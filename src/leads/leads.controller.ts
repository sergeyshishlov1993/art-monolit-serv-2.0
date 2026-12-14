import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards, ParseUUIDPipe, UnauthorizedException, Req } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('leads')
export class LeadsController {
    constructor(private leadsService: LeadsService) {}

    @UseGuards(ThrottlerGuard)
    @Throttle({ default: { limit: 5, ttl: 60_000 } })
    @Post()
    create(@Body() dto: CreateLeadDto) {
        return this.leadsService.create(dto);
    }

    @UseGuards(JwtAuthGuard)
    @Get()
    findAll(
        @Query('status') status?: string,
        @Query('source') source?: string,
        @Query('search') search?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.leadsService.findAll({
            status,
            source,
            search,
            page: page ? parseInt(page, 10) : undefined,
            limit: limit ? parseInt(limit, 10) : undefined,
        });
    }

    @UseGuards(JwtAuthGuard)
    @Get('stats')
    stats() {
        return this.leadsService.stats();
    }

    @UseGuards(JwtAuthGuard)
    @Get(':id')
    findById(@Param('id') id: string) {
        return this.leadsService.findById(id);
    }

    @UseGuards(JwtAuthGuard)
    @Put(':id')
    update(@Param('id') id: string, @Body() dto: UpdateLeadDto) {
        return this.leadsService.update(id, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.leadsService.remove(id);
    }
}

@Controller('leads/crm')
export class CrmLeadsController {
    constructor(
        private readonly leadsService: LeadsService,
        private readonly configService: ConfigService,
    ) {}

    @Get(':id')
    async findForCrm(@Param('id', ParseUUIDPipe) id: string, @Req() request: Request) {
        const token = this.configService.get<string>('CRM_INTEGRATION_TOKEN');
        if (!token || request.headers.authorization !== `Bearer ${token}`) {
            throw new UnauthorizedException();
        }

        const lead = await this.leadsService.findById(id);
        const product = lead.product;
        const baseUrl = this.configService.get<string>('SITE_URL', 'https://www.art-monolit.com.ua').replace(/\/$/, '');

        return {
            name: lead.name,
            phone: lead.phone,
            comment: lead.message ?? null,
            productId: product?.id ?? null,
            productTitle: product?.title ?? null,
            productImageUrl: product?.images[0]?.url ?? null,
            productUrl: product
                ? `${baseUrl}/catalog/${encodeURIComponent(product.category?.slug ?? '')}/${encodeURIComponent(product.slug)}`
                : null,
            city: lead.city ?? null,
            utmSource: lead.utmSource ?? null,
            utmMedium: lead.utmMedium ?? null,
            utmCampaign: lead.utmCampaign ?? null,
            utmContent: lead.utmContent ?? null,
            entryPath: lead.entryPath ?? null,
        };
    }
}
