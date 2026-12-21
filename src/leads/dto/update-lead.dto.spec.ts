import { ValidationPipe } from '@nestjs/common';
import { UpdateLeadDto } from './update-lead.dto';

const pipe = new ValidationPipe({ whitelist: true, transform: true });
const parse = (body: object) => pipe.transform(body, { type: 'body', metatype: UpdateLeadDto });

describe('UpdateLeadDto', () => {
    it('keeps client fields and allows clearing email and message', async () => {
        const body = { name: 'Іван', phone: '+380501112233', email: null, message: null, adminComment: '' };
        expect(await parse(body)).toEqual(body);
        expect(await parse({ email: 'a@b.com' })).toEqual({ email: 'a@b.com' });
        expect(await parse({ status: 'ORDERED' })).toEqual({ status: 'ORDERED' });
    });

    it.each([{ name: '' }, { name: null }, { phone: '' }, { phone: null }, { email: 'not-email' }])('rejects %j', async (body) => {
        await expect(parse(body)).rejects.toThrow();
    });
});
