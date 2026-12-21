import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { TelegramService } from '../telegram/telegram.service'
import { CreateLeadDto } from './dto/create-lead.dto'
import { UpdateLeadDto } from './dto/update-lead.dto'
import { SiteSettingsService } from '../site-settings/site-settings.service'

const PRODUCT_SELECT = {
    id: true,
    title: true,
    slug: true,
    category: { select: { slug: true } },
    // Главное фото — для конструктора макета в CRM
    images: { orderBy: { isMain: 'desc' }, take: 1, select: { url: true } },
} as const

type LeadStatus = 'NEW' | 'IN_PROGRESS' | 'CALCULATION' | 'OFFER' | 'ORDERED' | 'REJECTED'

type FindAllFilters = {
    status?: string
    source?: string
    city?: string
    search?: string
    page?: number
    limit?: number
}

type FindAllResult = {
    items: Awaited<ReturnType<LeadsService['findById']>>[]
    total: number
    page: number
    limit: number
    totalPages: number
}

const cleanTrackingValue = (value: unknown, maxLength: number): string | undefined => {
    if (typeof value !== 'string') return undefined
    const cleaned = value.normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLength)
    return cleaned || undefined
}

const cleanEntryPath = (value: unknown): string | undefined => {
    const path = cleanTrackingValue(value, 500)
    if (!path || !/^\/(?!\/)[\p{L}\p{N}_/-]*$/u.test(path)) return undefined
    if (path.split('/').some((part) => /^\d{7,}$/.test(part) || /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(part))) return undefined
    return path
}

@Injectable()
export class LeadsService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly telegramService: TelegramService,
        private readonly siteSettingsService: SiteSettingsService,
    ) {}

    async findAll(filters: FindAllFilters): Promise<FindAllResult> {
        const page: number = filters.page && filters.page > 0 ? filters.page : 1
        const limit: number = filters.limit && filters.limit > 0 ? filters.limit : 20
        const skip: number = (page - 1) * limit

        // Телефони записані по-різному, тому порівнюємо лише цифри
        const digits = /^[\d\s()+-]+$/.test(filters.search ?? '') ? filters.search!.replace(/\D/g, '') : ''
        const byPhone = digits
            ? await this.prisma.$queryRaw<{ id: string }[]>`SELECT id FROM leads WHERE regexp_replace(phone, '[^0-9]', '', 'g') LIKE ${`%${digits}%`}`
            : []

        const where = {
            ...(filters.status && { status: filters.status as LeadStatus }),
            ...(filters.source && { source: filters.source }),
            ...(filters.city && { city: filters.city }),
            ...(filters.search && {
                OR: [
                    { name: { contains: filters.search, mode: 'insensitive' as const } },
                    { id: { in: byPhone.map((lead) => lead.id) } },
                    { email: { contains: filters.search, mode: 'insensitive' as const } },
                ],
            }),
        }

        const [items, total] = await this.prisma.$transaction([
            this.prisma.lead.findMany({
                where,
                include: {
                    product: { select: PRODUCT_SELECT },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.lead.count({
                where,
            }),
        ])

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        }
    }

    async stats() {
        const days = 14;
        const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' });

        const [bySource, byStatus, byUtm, rows] = await Promise.all([
            this.prisma.lead.groupBy({ by: ['source'], _count: { _all: true } }),
            this.prisma.lead.groupBy({ by: ['status'], _count: { _all: true } }),
            this.prisma.lead.groupBy({ by: ['utmSource', 'utmCampaign'], where: { utmSource: { not: null } }, _count: { _all: true } }),
            this.prisma.$queryRaw<{ day: string; count: number }[]>`
                SELECT to_char(("createdAt" AT TIME ZONE 'Europe/Kyiv')::date, 'YYYY-MM-DD') AS day, count(*)::int AS count
                FROM leads
                WHERE "createdAt" >= now() - interval '15 days'
                GROUP BY 1`,
        ]);

        const counts = new Map(rows.map((row) => [row.day, row.count]));
        const byDay = Array.from({ length: days }, (_, index) => {
            const date = formatter.format(new Date(Date.now() - (days - 1 - index) * 24 * 60 * 60 * 1000));
            return { date, count: counts.get(date) ?? 0 };
        });

        return {
            total: byStatus.reduce((sum, item) => sum + item._count._all, 0),
            byDay,
            bySource: bySource
                .map((item) => ({ source: item.source, count: item._count._all }))
                .sort((first, second) => second.count - first.count),
            byUtm: byUtm
                .map((item) => ({ source: item.utmSource ?? '', campaign: item.utmCampaign, count: item._count._all }))
                .sort((first, second) => second.count - first.count)
                .slice(0, 8),
            byStatus: byStatus.map((item) => ({ status: item.status, count: item._count._all })),
        };
    }

    async findById(id: string) {
        const lead = await this.prisma.lead.findUnique({
            where: { id },
            include: {
                product: { select: PRODUCT_SELECT },
            },
        })

        if (!lead) {
            throw new NotFoundException('Lead not found')
        }

        return lead
    }

    async create(dto: CreateLeadDto) {
        const { website } = dto

        // Honeypot заповнений — це бот: відповідаємо успіхом, але нічого не зберігаємо
        if (website) {
            return { ok: true }
        }

        const requestedCity = typeof dto.city === 'string' && /^[a-z0-9-]{1,50}$/.test(dto.city) ? dto.city : undefined
        const stores = requestedCity ? (await this.siteSettingsService.get()).stores : []
        const city = requestedCity && stores.some((store) => store.id === requestedCity) ? requestedCity : undefined
        const pixel = cleanTrackingValue(dto.pixel, 200)
        const utmSource = cleanTrackingValue(dto.utmSource, 100)
        const utmMedium = cleanTrackingValue(dto.utmMedium, 100)
        const utmCampaign = cleanTrackingValue(dto.utmCampaign, 100)
        const utmContent = cleanTrackingValue(dto.utmContent, 100)
        const entryPath = cleanEntryPath(dto.entryPath)
        // Метки из ссылки — первая сторона: пишутся только в нашу заявку, в Meta не уходят, согласие не нужно.
        const tracking = {
            ...(pixel !== undefined && { pixel }),
            ...(utmSource !== undefined && { utmSource }),
            ...(utmMedium !== undefined && { utmMedium }),
            ...(utmCampaign !== undefined && { utmCampaign }),
            ...(utmContent !== undefined && { utmContent }),
            ...(entryPath !== undefined && { entryPath }),
        }

        const lead = await this.prisma.lead.create({
            data: {
                name: dto.name,
                phone: dto.phone,
                message: dto.message,
                productId: dto.productId,
                source: dto.source,
                ...(city && { city }),
                ...tracking,
            },
            include: {
                product: { select: PRODUCT_SELECT },
            },
        })

        this.telegramService.sendLeadNotification({
            id: lead.id,
            name: lead.name,
            phone: lead.phone,
            message: lead.message,
            source: lead.source,
            pixel: lead.pixel,
            utmSource: lead.utmSource,
            utmMedium: lead.utmMedium,
            utmCampaign: lead.utmCampaign,
            product: lead.product,
        })

        return lead
    }

    async update(id: string, dto: UpdateLeadDto) {
        await this.findById(id)

        return this.prisma.lead.update({
            where: { id },
            data: dto,
            include: {
                product: { select: PRODUCT_SELECT },
            },
        })
    }

    async remove(id: string) {
        await this.findById(id)

        return this.prisma.lead.delete({
            where: { id },
        })
    }
}
