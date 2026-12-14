import { PATH_METADATA } from '@nestjs/common/constants';
import { CrmLeadsController } from './leads.controller';

describe('CrmLeadsController route', () => {
    it('combines with the global api prefix to expose the expected route', () => {
        const controllerPath = Reflect.getMetadata(PATH_METADATA, CrmLeadsController);
        const methodPath = Reflect.getMetadata(PATH_METADATA, CrmLeadsController.prototype.findForCrm);
        expect(`${controllerPath}/:id`).toBe('leads/crm/:id');
        expect(methodPath).toBe(':id');
        expect(`api/${controllerPath}/:id`).toBe('api/leads/crm/:id');
    });
});
