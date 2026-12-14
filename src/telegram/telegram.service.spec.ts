import { TelegramService } from './telegram.service';

describe('TelegramService CRM estimation button', () => {
    it('adds a lead ID link only when both CRM settings exist', async () => {
        const config = { getOrThrow: (key: string) => ({ TELEGRAM_BOT_TOKEN: 'test', TELEGRAM_CHAT_ID: 'test' })[key], get: (key: string, fallback?: string) => ({ CRM_APP_URL: 'https://crm.example/', CRM_INTEGRATION_TOKEN: 'server-secret', SITE_URL: 'https://site.example' })[key] ?? fallback };
        const service = new TelegramService(config as never);
        const originalFetch = global.fetch;
        const fetchMock = jest.fn().mockResolvedValue({ ok: true });
        global.fetch = fetchMock;

        try {
            await service.sendLeadNotification({ id: '9e5b7680-b0f8-4ddd-b191-c47d369f9cda', name: 'Private name', phone: '+380501234567' });
            const payload = JSON.parse(fetchMock.mock.calls[0][1].body);
            expect(payload.reply_markup.inline_keyboard[0][0]).toEqual({
                text: 'Створити прорахунок',
                url: 'https://crm.example/order-estimation?siteLeadId=9e5b7680-b0f8-4ddd-b191-c47d369f9cda',
            });
            expect(payload.reply_markup.inline_keyboard[0][0].url).not.toContain('Private name');
            expect(payload.reply_markup.inline_keyboard[0][0].url).not.toContain('+380');
        } finally {
            global.fetch = originalFetch;
        }
    });
});
