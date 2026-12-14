import { IsString, IsOptional, IsUUID, IsNotEmpty, MaxLength, Allow } from 'class-validator';

export class CreateLeadDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    phone: string;

    @IsOptional()
    @IsString()
    @MaxLength(2000)
    message?: string;

    @IsOptional()
    @IsUUID()
    productId?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    source?: string;

    // Optional metadata is sanitized independently in the service so bad tracking
    // values never prevent an otherwise valid lead from being saved.
    @Allow()
    pixel?: unknown;

    @Allow()
    utmSource?: unknown;

    @Allow()
    utmMedium?: unknown;

    @Allow()
    utmCampaign?: unknown;

    @Allow()
    utmContent?: unknown;

    @Allow()
    entryPath?: unknown;

    @Allow()
    city?: unknown;

    @Allow()
    analyticsConsent?: unknown;

    // Honeypot: людина не бачить це поле, боти його заповнюють
    @IsOptional()
    @IsString()
    @MaxLength(200)
    website?: string;
}
