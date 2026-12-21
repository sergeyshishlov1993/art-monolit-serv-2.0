export declare class CreateCategoryDto {
    name: string;
    slug: string;
    description?: string;
    imageUrl?: string;
    seoTitle?: string;
    seoDescription?: string;
    parentId?: string | null;
    sortOrder?: number;
    isActive?: boolean;
}
