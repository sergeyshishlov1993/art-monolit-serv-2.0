import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
export declare class LeadsController {
    private leadsService;
    constructor(leadsService: LeadsService);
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
    findAll(status?: string, source?: string, search?: string, page?: string, limit?: string): Promise<{
        items: Awaited<ReturnType<LeadsService["findById"]>>[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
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
export declare class CrmLeadsController {
    private readonly leadsService;
    private readonly configService;
    constructor(leadsService: LeadsService, configService: ConfigService);
    private checkToken;
    list(request: Request, status?: string, city?: string, search?: string, page?: string): Promise<{
        items: Awaited<ReturnType<LeadsService["findById"]>>[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    update(id: string, dto: UpdateLeadDto, request: Request): Promise<{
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
    findForCrm(id: string, request: Request): Promise<{
        name: string;
        phone: string;
        status: import(".prisma/client").$Enums.LeadStatus;
        comment: string | null;
        productId: string | null;
        productTitle: string | null;
        productImageUrl: string | null;
        productUrl: string | null;
        city: string | null;
        utmSource: string | null;
        utmMedium: string | null;
        utmCampaign: string | null;
        utmContent: string | null;
        entryPath: string | null;
    }>;
}
