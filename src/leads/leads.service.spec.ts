import { LeadsService } from './leads.service';

function build() {
    const created = { id: '1', name: 'Іван', phone: '+380501112233', message: null, source: 'product_page', pixel: null, utmSource: 'google', utmMedium: 'cpc', utmCampaign: 'granit', product: null };
    const prisma = { lead: { create: jest.fn().mockResolvedValue(created) } };
    const telegram = { sendLeadNotification: jest.fn() };
    const settings = { get: jest.fn().mockResolvedValue({ stores: [{ id: 'zaporizhzhia' }, { id: 'cherkasy' }] }) };
    return { service: new LeadsService(prisma as never, telegram as never, settings as never), prisma, telegram };
}

describe('LeadsService.create', () => {
    it('зберігає UTM і передає їх у Telegram', async () => {
        const { service, prisma, telegram } = build();
        await service.create({ name: 'Іван', phone: '+380501112233', analyticsConsent: true, utmSource: 'google', utmMedium: 'cpc', utmCampaign: 'granit' });

        expect(prisma.lead.create.mock.calls[0][0].data).toMatchObject({ utmSource: 'google', utmMedium: 'cpc', utmCampaign: 'granit' });
        expect(telegram.sendLeadNotification).toHaveBeenCalledWith(expect.objectContaining({ utmSource: 'google', utmCampaign: 'granit' }));
    });

    it('заповнений honeypot: нічого не зберігає і не шле в Telegram', async () => {
        const { service, prisma, telegram } = build();
        await service.create({ name: 'bot', phone: '+380501112233', website: 'http://spam' });

        expect(prisma.lead.create).not.toHaveBeenCalled();
        expect(telegram.sendLeadNotification).not.toHaveBeenCalled();
    });

    it('поле website не потрапляє в базу', async () => {
        const { service, prisma } = build();
        await service.create({ name: 'Іван', phone: '+380501112233', website: '' });

        expect(prisma.lead.create.mock.calls[0][0].data).not.toHaveProperty('website');
    });

    it('зберігає місто і tracking-поля без згоди', async () => {
        const { service, prisma } = build();
        await service.create({
            name: 'Іван', phone: '+380501112233', city: 'cherkasy', analyticsConsent: false,
            pixel: 'pixel-1', utmSource: 'google', utmContent: 'banner', entryPath: '/catalog/granite',
        });
        const data = prisma.lead.create.mock.calls[0][0].data;
        expect(data.city).toBe('cherkasy');
        expect(data.pixel).toBe('pixel-1');
        expect(data.utmSource).toBe('google');
        expect(data.utmContent).toBe('banner');
        expect(data.entryPath).toBe('/catalog/granite');
    });

    it('stores consented tracking values individually and omits malformed values and invalid city', async () => {
        const { service, prisma } = build();
        await service.create({
            name: 'Іван', phone: '+380501112233', city: 'unknown', analyticsConsent: true,
            pixel: ' px-1 ', utmSource: 42 as never, utmMedium: ' cpc ', utmCampaign: 'spring',
            utmContent: 'hero', entryPath: '/catalog/granite?phone=12345678',
        });
        const data = prisma.lead.create.mock.calls[0][0].data;
        expect(data).not.toHaveProperty('city');
        expect(data.pixel).toBe('px-1');
        expect(data).not.toHaveProperty('utmSource');
        expect(data.utmMedium).toBe('cpc');
        expect(data.utmCampaign).toBe('spring');
        expect(data.utmContent).toBe('hero');
        expect(data).not.toHaveProperty('entryPath');
    });
});
