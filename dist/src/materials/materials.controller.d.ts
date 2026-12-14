import { MaterialsService } from './materials.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';
export declare class MaterialsController {
    private materialsService;
    constructor(materialsService: MaterialsService);
    findAll(all?: string): import(".prisma/client").Prisma.PrismaPromise<{
        slug: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        sortOrder: number;
    }[]>;
    create(dto: CreateMaterialDto): import(".prisma/client").Prisma.Prisma__MaterialClient<{
        slug: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        sortOrder: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, dto: UpdateMaterialDto): Promise<{
        slug: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        sortOrder: number;
    }>;
    remove(id: string): Promise<{
        slug: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        sortOrder: number;
    }>;
}
