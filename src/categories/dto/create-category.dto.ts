import { IsString, IsOptional, IsInt, IsBoolean, IsUUID } from 'class-validator';

export class CreateCategoryDto {
    @IsString()
    name: string;

    @IsString()
    slug: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    imageUrl?: string;

    @IsOptional()
    @IsString()
    seoTitle?: string;

    @IsOptional()
    @IsString()
    seoDescription?: string;

    // null — зробити категорію верхнього рівня
    @IsOptional()
    @IsUUID()
    parentId?: string | null;

    @IsOptional()
    @IsInt()
    sortOrder?: number;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}