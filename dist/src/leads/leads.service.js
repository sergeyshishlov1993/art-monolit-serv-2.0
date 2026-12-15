"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const telegram_service_1 = require("../telegram/telegram.service");
const site_settings_service_1 = require("../site-settings/site-settings.service");
const PRODUCT_SELECT = {
    id: true,
    title: true,
    slug: true,
    category: { select: { slug: true } },
    images: { orderBy: { isMain: 'desc' }, take: 1, select: { url: true } },
};
const cleanTrackingValue = (value, maxLength) => {
    if (typeof value !== 'string')
        return undefined;
    const cleaned = value.normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLength);
    return cleaned || undefined;
};
const cleanEntryPath = (value) => {
    const path = cleanTrackingValue(value, 500);
    if (!path || !/^\/(?!\/)[\p{L}\p{N}_/-]*$/u.test(path))
        return undefined;
    if (path.split('/').some((part) => /^\d{7,}$/.test(part) || /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(part)))
        return undefined;
    return path;
};
let LeadsService = class LeadsService {
    constructor(prisma, telegramService, siteSettingsService) {
        this.prisma = prisma;
        this.telegramService = telegramService;
        this.siteSettingsService = siteSettingsService;
    }
    async findAll(filters) {
        const page = filters.page && filters.page > 0 ? filters.page : 1;
        const limit = filters.limit && filters.limit > 0 ? filters.limit : 20;
        const skip = (page - 1) * limit;
        const digits = /^[\d\s()+-]+$/.test(filters.search ?? '') ? filters.search.replace(/\D/g, '') : '';
        const byPhone = digits
            ? await this.prisma.$queryRaw `SELECT id FROM leads WHERE regexp_replace(phone, '[^0-9]', '', 'g') LIKE ${`%${digits}%`}`
            : [];
        const where = {
            ...(filters.status && { status: filters.status }),
            ...(filters.source && { source: filters.source }),
            ...(filters.city && { city: filters.city }),
            ...(filters.search && {
                OR: [
                    { name: { contains: filters.search, mode: 'insensitive' } },
                    { id: { in: byPhone.map((lead) => lead.id) } },
                    { email: { contains: filters.search, mode: 'insensitive' } },
                ],
            }),
        };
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
        ]);
        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async stats() {
        const days = 14;
        const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' });
        const [bySource, byStatus, byUtm, rows] = await Promise.all([
            this.prisma.lead.groupBy({ by: ['source'], _count: { _all: true } }),
            this.prisma.lead.groupBy({ by: ['status'], _count: { _all: true } }),
            this.prisma.lead.groupBy({ by: ['utmSource', 'utmCampaign'], where: { utmSource: { not: null } }, _count: { _all: true } }),
            this.prisma.$queryRaw `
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
    async findById(id) {
        const lead = await this.prisma.lead.findUnique({
            where: { id },
            include: {
                product: { select: PRODUCT_SELECT },
            },
        });
        if (!lead) {
            throw new common_1.NotFoundException('Lead not found');
        }
        return lead;
    }
    async create(dto) {
        const { website } = dto;
        if (website) {
            return { ok: true };
        }
        const requestedCity = typeof dto.city === 'string' && /^[a-z0-9-]{1,50}$/.test(dto.city) ? dto.city : undefined;
        const stores = requestedCity ? (await this.siteSettingsService.get()).stores : [];
        const city = requestedCity && stores.some((store) => store.id === requestedCity) ? requestedCity : undefined;
        const pixel = cleanTrackingValue(dto.pixel, 200);
        const utmSource = cleanTrackingValue(dto.utmSource, 100);
        const utmMedium = cleanTrackingValue(dto.utmMedium, 100);
        const utmCampaign = cleanTrackingValue(dto.utmCampaign, 100);
        const utmContent = cleanTrackingValue(dto.utmContent, 100);
        const entryPath = cleanEntryPath(dto.entryPath);
        const tracking = {
            ...(pixel !== undefined && { pixel }),
            ...(utmSource !== undefined && { utmSource }),
            ...(utmMedium !== undefined && { utmMedium }),
            ...(utmCampaign !== undefined && { utmCampaign }),
            ...(utmContent !== undefined && { utmContent }),
            ...(entryPath !== undefined && { entryPath }),
        };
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
        });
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
        });
        return lead;
    }
    async update(id, dto) {
        await this.findById(id);
        return this.prisma.lead.update({
            where: { id },
            data: dto,
            include: {
                product: { select: PRODUCT_SELECT },
            },
        });
    }
    async remove(id) {
        await this.findById(id);
        return this.prisma.lead.delete({
            where: { id },
        });
    }
};
exports.LeadsService = LeadsService;
exports.LeadsService = LeadsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        telegram_service_1.TelegramService,
        site_settings_service_1.SiteSettingsService])
], LeadsService);
//# sourceMappingURL=leads.service.js.map