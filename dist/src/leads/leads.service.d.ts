import { PrismaService } from '../prisma/prisma.service';
import { TelegramService } from '../telegram/telegram.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { SiteSettingsService } from '../site-settings/site-settings.service';
type FindAllFilters = {
    status?: string;
    source?: string;
    city?: string;
    search?: string;
    page?: number;
    limit?: number;
};
type FindAllResult = {
    items: Awaited<ReturnType<LeadsService['findById']>>[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};
export declare class LeadsService {
    private readonly prisma;
    private readonly telegramService;
    private readonly siteSettingsService;
    constructor(prisma: PrismaService, telegramService: TelegramService, siteSettingsService: SiteSettingsService);
    findAll(filters: FindAllFilters): Promise<FindAllResult>;
    stats(): Promise<{
        total: number;
        byDay: {
            date: string;
            count: number;
        }[];
        bySource: {
            source: string;
            count: number;
        }[];
        byUtm: {
            source: string;
            campaign: string | null;
            count: number;
        }[];
        byStatus: {
            status: import(".prisma/client").$Enums.LeadStatus;
            count: number;
        }[];
    }>;
    findById(id: string): Promise<{
        product: {
            title: string;
            slug: string;
            category: {
                slug: string;
            };
            id: string;
            images: {
                url: string;
            }[];
        } | null;
    } & {
        number: number;
        phone: string;
        adminComment: string | null;
        productId: string | null;
        email: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        message: string | null;
        source: string;
        pixel: string | null;
        utmSource: string | null;
        utmMedium: string | null;
        utmCampaign: string | null;
        utmContent: string | null;
        entryPath: string | null;
        city: string | null;
        status: import(".prisma/client").$Enums.LeadStatus;
        rejectReason: string | null;
        reminderSentAt: Date | null;
    }>;
    create(dto: CreateLeadDto): Promise<({
        product: {
            title: string;
            slug: string;
            category: {
                slug: string;
            };
            id: string;
            images: {
                url: string;
            }[];
        } | null;
    } & {
        number: number;
        phone: string;
        adminComment: string | null;
        productId: string | null;
        email: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        message: string | null;
        source: string;
        pixel: string | null;
        utmSource: string | null;
        utmMedium: string | null;
        utmCampaign: string | null;
        utmContent: string | null;
        entryPath: string | null;
        city: string | null;
        status: import(".prisma/client").$Enums.LeadStatus;
        rejectReason: string | null;
        reminderSentAt: Date | null;
    }) | {
        ok: boolean;
    }>;
    update(id: string, dto: UpdateLeadDto): Promise<{
        product: {
            title: string;
            slug: string;
            category: {
                slug: string;
            };
            id: string;
            images: {
                url: string;
            }[];
        } | null;
    } & {
        number: number;
        phone: string;
        adminComment: string | null;
        productId: string | null;
        email: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        message: string | null;
        source: string;
        pixel: string | null;
        utmSource: string | null;
        utmMedium: string | null;
        utmCampaign: string | null;
        utmContent: string | null;
        entryPath: string | null;
        city: string | null;
        status: import(".prisma/client").$Enums.LeadStatus;
        rejectReason: string | null;
        reminderSentAt: Date | null;
    }>;
    remove(id: string): Promise<{
        number: number;
        phone: string;
        adminComment: string | null;
        productId: string | null;
        email: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        message: string | null;
        source: string;
        pixel: string | null;
        utmSource: string | null;
        utmMedium: string | null;
        utmCampaign: string | null;
        utmContent: string | null;
        entryPath: string | null;
        city: string | null;
        status: import(".prisma/client").$Enums.LeadStatus;
        rejectReason: string | null;
        reminderSentAt: Date | null;
    }>;
}
export {};
