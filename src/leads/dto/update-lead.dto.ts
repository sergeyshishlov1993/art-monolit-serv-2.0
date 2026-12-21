import { IsString, IsOptional, IsEnum, IsEmail, IsNotEmpty, MaxLength, ValidateIf } from 'class-validator';

enum LeadStatus {
    NEW = 'NEW',
    IN_PROGRESS = 'IN_PROGRESS',
    CALCULATION = 'CALCULATION',
    OFFER = 'OFFER',
    ORDERED = 'ORDERED',
    REJECTED = 'REJECTED',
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

    // Причина відмови, необов'язкова
    @IsOptional()
    @IsString()
    @MaxLength(1000)
    rejectReason?: string | null;

    @IsOptional()
    @IsString()
    adminComment?: string;
}