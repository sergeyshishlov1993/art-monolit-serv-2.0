import { IsString, IsOptional, IsEnum, IsEmail, IsNotEmpty, MaxLength, ValidateIf } from 'class-validator';

enum LeadStatus {
    NEW = 'NEW',
    IN_PROGRESS = 'IN_PROGRESS',
    DONE = 'DONE',
    CANCELED = 'CANCELED',
}

// Имя и телефон можно не передавать, но нельзя очистить (null в базе запрещён)
const IfSent = () => ValidateIf((_, value) => value !== undefined);

export class UpdateLeadDto {
    @IfSent()
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name?: string;

    @IfSent()
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    phone?: string;

    @IsOptional()
    @IsEmail()
    email?: string | null;

    @IsOptional()
    @IsString()
    @MaxLength(2000)
    message?: string | null;

    @IsOptional()
    @IsEnum(LeadStatus)
    status?: LeadStatus;

    @IsOptional()
    @IsString()
    adminComment?: string;
}