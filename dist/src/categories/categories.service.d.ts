import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
export declare class CategoriesService {
    private prisma;
    private config;
    private s3;
    private bucket;
    private cdnUrl;
    constructor(prisma: PrismaService, config: ConfigService);
    private extractS3Key;
    private deleteFromS3;
    findAll(includeInactive?: boolean): import(".prisma/client").Prisma.PrismaPromise<({
        _count: {
            products: number;
        };
    } & {
        slug: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        imageUrl: string | null;
        seoTitle: string | null;
        seoDescription: string | null;
        parentId: string | null;
        sortOrder: number;
    })[]>;
    findBySlug(slug: string): Promise<{
        products: ({
            images: {
                url: string;
                productId: string;
                id: string;
                createdAt: Date;
                sortOrder: number;
                isMain: boolean;
                s3Key: string;
                alt: string | null;
            }[];
        } & {
            title: string;
            slug: string;
            badges: import(".prisma/client").$Enums.ProductBadge[];
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            seoTitle: string | null;
            seoDescription: string | null;
            categoryId: string;
            discountPercent: number | null;
        })[];
    } & {
        slug: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        imageUrl: string | null;
        seoTitle: string | null;
        seoDescription: string | null;
        parentId: string | null;
        sortOrder: number;
    }>;
    create(dto: CreateCategoryDto): Promise<{
        slug: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        imageUrl: string | null;
        seoTitle: string | null;
        seoDescription: string | null;
        parentId: string | null;
        sortOrder: number;
    }>;
    update(id: string, dto: UpdateCategoryDto): Promise<{
        slug: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        imageUrl: string | null;
        seoTitle: string | null;
        seoDescription: string | null;
        parentId: string | null;
        sortOrder: number;
    }>;
    remove(id: string): Promise<{
        slug: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        description: string | null;
        imageUrl: string | null;
        seoTitle: string | null;
        seoDescription: string | null;
        parentId: string | null;
        sortOrder: number;
    }>;
    private checkParent;
    private findById;
}
