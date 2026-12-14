"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var TelegramService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
let TelegramService = TelegramService_1 = class TelegramService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(TelegramService_1.name);
        this.botToken = this.configService.getOrThrow('TELEGRAM_BOT_TOKEN');
        this.chatId = this.configService.getOrThrow('TELEGRAM_CHAT_ID');
        this.siteUrl = this.configService.get('SITE_URL', 'https://www.art-monolit.com.ua');
    }
    async sendLeadNotification(lead) {
        let productLink = '—';
        if (lead.product) {
            const categorySlug = lead.product.category?.slug || '';
            const productSlug = lead.product.slug;
            const url = `${this.siteUrl}/catalog/${categorySlug}/${productSlug}`;
            productLink = `<a href="${url}">${escapeHtml(lead.product.title)}</a>`;
        }
        const utm = [lead.utmSource, lead.utmMedium, lead.utmCampaign]
            .filter((part) => Boolean(part))
            .map(escapeHtml)
            .join(' / ');
        const pixel = lead.pixel && lead.pixel !== 'undefined' ? escapeHtml(lead.pixel) : '—';
        const crmAppUrl = this.configService.get('CRM_APP_URL')?.replace(/\/$/, '');
        const crmToken = this.configService.get('CRM_INTEGRATION_TOKEN');
        const text = `
📦 <b>Нове замовлення!</b>

👤 <b>Ім'я:</b> ${escapeHtml(lead.name || 'Не вказано')}
📱 <b>Телефон:</b> ${escapeHtml(lead.phone || 'Не вказано')}
💬 <b>Повідомлення:</b> ${lead.message ? escapeHtml(lead.message) : '—'}
🔗 <b>Товар:</b> ${productLink}
📍 <b>Джерело:</b> ${lead.source ? escapeHtml(lead.source) : '—'}
Pixel: ${pixel}${utm ? `\n🎯 <b>Реклама:</b> ${utm}` : ''}
    `.trim();
        const replyMarkup = crmAppUrl && crmToken ? {
            inline_keyboard: [[{ text: 'Створити прорахунок', url: `${crmAppUrl}/order-estimation?siteLeadId=${encodeURIComponent(lead.id)}` }]],
        } : undefined;
        const photo = lead.product?.images?.[0]?.url;
        if (photo && text.length <= 1024 && (await this.call('sendPhoto', { photo, caption: text, replyMarkup })))
            return;
        await this.send(text, replyMarkup);
    }
    async sendOverdueLeadsReminder(leads) {
        const lines = leads.map((lead) => {
            const minutes = Math.round((Date.now() - lead.createdAt.getTime()) / 60000);
            return `№${lead.number} · ${escapeHtml(lead.name)} · ${escapeHtml(lead.phone)} · ${minutes} хв тому`;
        });
        return this.send(`⏰ <b>Необроблені заявки (понад 30 хв)</b>\n\n${lines.join('\n')}`);
    }
    send(text, replyMarkup) {
        return this.call('sendMessage', { text, disable_web_page_preview: true, replyMarkup });
    }
    async call(method, { replyMarkup, ...payload }) {
        try {
            const response = await fetch(`https://api.telegram.org/bot${this.botToken}/${method}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: this.chatId,
                    ...payload,
                    parse_mode: 'HTML',
                    ...(replyMarkup && { reply_markup: replyMarkup }),
                }),
            });
            if (!response.ok) {
                const error = await response.text();
                this.logger.error(`Telegram API error: ${error}`);
                return false;
            }
            return true;
        }
        catch (error) {
            this.logger.error('Failed to send Telegram notification', error);
            return false;
        }
    }
};
exports.TelegramService = TelegramService;
exports.TelegramService = TelegramService = TelegramService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], TelegramService);
//# sourceMappingURL=telegram.service.js.map