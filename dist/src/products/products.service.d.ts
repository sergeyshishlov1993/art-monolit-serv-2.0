import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateSpecDto } from './dto/create-spec.dto';
import { UpdateSpecDto } from './dto/update-spec.dto';
import { Prisma } from '@prisma/client';
export declare class ProductsService {
    private prisma;
    private config;
    private s3;
    private bucket;
    constructor(prisma: PrismaService, config: ConfigService);
    private deleteFromS3;
    private productInclude;
    findAll(filters: {
        categoryId?: string;
        targetGroupSlug?: string;
        materialSlug?: string;
        badge?: string;
        search?: string;
        sort?: string;
        all?: boolean;
        page: number;
        limit: number;
    }): Promise<{
        items: ({
            materials: {
                slug: string;
                id: string;
                name: string;
            }[];
            category: {
                slug: string;
                id: string;
                name: string;
                parent: {
                    slug: string;
                    name: string;
                } | null;
            };
            _count: {
                images: number;
            };
            targetGroups: {
                slug: string;
                id: string;
                name: string;
            }[];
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
            specs: {
                key: string;
                value: string;
                productId: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                sortOrder: number;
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
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasMore: boolean;
    }>;
    getCounts(filters: {
        categoryId?: string;
        targetGroupSlug?: string;
        materialSlug?: string;
        badge?: string;
    }): Promise<{
        total: number;
        categories: {
            slug: string;
            count: number;
        }[];
        materials: {
            slug: string;
            count: number;
        }[];
        targetGroups: {
            slug: string;
            count: number;
        }[];
        badges: {
            badge: string;
            count: number;
        }[];
    }>;
    findBySlug(slug: string): Promise<{
        materials: {
            slug: string;
            id: string;
            name: string;
        }[];
        category: {
            slug: string;
            id: string;
            name: string;
            parent: {
                slug: string;
                name: string;
            } | null;
        };
        targetGroups: {
            slug: string;
            id: string;
            name: string;
        }[];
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
        specs: {
            key: string;
            value: string;
            productId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            sortOrder: number;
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
    }>;
    create(dto: CreateProductDto): Prisma.Prisma__ProductClient<{
        materials: {
            slug: string;
            id: string;
            name: string;
        }[];
        category: {
            slug: string;
            id: string;
            name: string;
            parent: {
                slug: string;
                name: string;
            } | null;
        };
        targetGroups: {
            slug: string;
            id: string;
            name: string;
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
    }, never, import("@prisma/client/runtime/client").DefaultArgs, Prisma.PrismaClientOptions>;
    update(id: string, dto: UpdateProductDto): Promise<{
        materials: {
            slug: string;
            id: string;
            name: string;
        }[];
        category: {
            slug: string;
            id: string;
            name: string;
            parent: {
                slug: string;
                name: string;
            } | null;
        };
        targetGroups: {
            slug: string;
            id: string;
            name: string;
        }[];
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
        specs: {
            key: string;
            value: string;
            productId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            sortOrder: number;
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
    }>;
    remove(id: string): Promise<{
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
    }>;
    setMainImage(productId: string, imageId: string): Promise<{
        materials: {
            slug: string;
            id: string;
            name: string;
        }[];
        category: {
            slug: string;
            id: string;
            name: string;
            parent: {
                slug: string;
                name: string;
            } | null;
        };
        targetGroups: {
            slug: string;
            id: string;
            name: string;
        }[];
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
        specs: {
            key: string;
            value: string;
            productId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            sortOrder: number;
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
    }>;
    addSpec(productId: string, dto: CreateSpecDto): Promise<{
        key: string;
        value: string;
        productId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        sortOrder: number;
    }>;
    updateSpec(specId: string, dto: UpdateSpecDto): Promise<{
        key: string;
        value: string;
        productId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        sortOrder: number;
    }>;
    removeSpec(specId: string): Promise<{
        key: string;
        value: string;
        productId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        sortOrder: number;
    }>;
    findById(id: string): Promise<{
        materials: {
            slug: string;
            id: string;
            name: string;
        }[];
        category: {
            slug: string;
            id: string;
            name: string;
            parent: {
                slug: string;
                name: string;
            } | null;
        };
        targetGroups: {
            slug: string;
            id: string;
            name: string;
        }[];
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
        specs: {
            key: string;
            value: string;
            productId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            sortOrder: number;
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
    }>;
}
