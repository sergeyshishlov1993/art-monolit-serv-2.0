import { TelegramService } from './telegram.service';

// Фото товару в повідомленні про заявку: sendPhoto, а якщо не вийшло — звичайний текст.
describe('TelegramService.sendLeadNotification', () => {
    const config = { getOrThrow: () => 'x', get: (key: string, fallback?: string) => ({ CRM_APP_URL: 'https://crm.test', CRM_INTEGRATION_TOKEN: 't' } as Record<string, string>)[key] ?? fallback };
    const lead = { id: 'id-1', name: 'Іван', phone: '+380', product: { title: 'Пам\'ятник 168', slug: 'p-168', category: { slug: 'odinarni' }, images: [{ url: 'https://cdn.test/p.webp' }] } };
    let calls: { method: string; body: Record<string, unknown> }[];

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
