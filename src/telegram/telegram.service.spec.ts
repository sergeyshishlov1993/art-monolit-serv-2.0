import { TelegramService } from './telegram.service';

// Фото товару в повідомленні про заявку: sendPhoto, а якщо не вийшло — звичайний текст.
describe('TelegramService.sendLeadNotification', () => {
    const config = { getOrThrow: () => 'x', get: (key: string, fallback?: string) => ({ CRM_APP_URL: 'https://crm.test', CRM_INTEGRATION_TOKEN: 't' } as Record<string, string>)[key] ?? fallback };
    const lead = { id: 'id-1', name: 'Іван', phone: '+380', product: { title: 'Пам\'ятник 168', slug: 'p-168', category: { slug: 'odinarni' }, images: [{ url: 'https://cdn.test/p.webp' }] } };
    let calls: { method: string; body: Record<string, unknown> }[];
    const originalFetch = global.fetch;
    afterEach(() => { global.fetch = originalFetch; });

    const mockFetch = (photoOk: boolean) => {
        calls = [];
        global.fetch = jest.fn(async (url: string, init: { body: string }) => {
            const method = url.split('/').pop()!;
            calls.push({ method, body: JSON.parse(init.body) });
            return { ok: method !== 'sendPhoto' || photoOk, text: async () => 'err' } as Response;
        }) as never;
    };

    it('надсилає фото товару з підписом і кнопкою', async () => {
        mockFetch(true);
        await new TelegramService(config as never).sendLeadNotification(lead);
        expect(calls.map((c) => c.method)).toEqual(['sendPhoto']);
        expect(calls[0].body).toMatchObject({ photo: 'https://cdn.test/p.webp', parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ url: 'https://crm.test/order-estimation?siteLeadId=id-1' }]] } });
        expect(String(calls[0].body.caption)).toContain('Пам\'ятник 168');
    });

    it('фото не прийняте або товару немає — текстове повідомлення', async () => {
        mockFetch(false);
        await new TelegramService(config as never).sendLeadNotification(lead);
        expect(calls.map((c) => c.method)).toEqual(['sendPhoto', 'sendMessage']);
        mockFetch(true);
        await new TelegramService(config as never).sendLeadNotification({ ...lead, product: null });
        expect(calls.map((c) => c.method)).toEqual(['sendMessage']);
    });

    it('задовгий підпис — одразу текст', async () => {
        mockFetch(true);
        await new TelegramService(config as never).sendLeadNotification({ ...lead, message: 'x'.repeat(1100) });
        expect(calls.map((c) => c.method)).toEqual(['sendMessage']);
    });
});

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
