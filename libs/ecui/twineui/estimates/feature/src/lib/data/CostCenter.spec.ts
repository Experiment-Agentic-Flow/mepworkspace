import { CostCenter } from './CostCenter';
import { CostItem } from './CostItem';

describe('CostCenter', () => {
    let subject: CostCenter;

    it('should create', () => {
        subject = new CostCenter('est-id', 'id', 'name', 'code');
        expect(subject).toBeDefined();
        expect(subject.typeDisplayName).toBeDefined();

        subject = new CostCenter('est-id', 'id', undefined, undefined);
        expect(subject.code).toBeDefined();
    });

    it('defaults', () => {
        subject = new CostCenter('est-id', 'id', 'name', 'code');
        expect(subject).toBeDefined();
        expect(subject.defaultObjectKeys()).toBeDefined();
        subject.defaultObjectKeys();

        subject.setFieldValue('code', 'code');
        expect(subject.getFieldValue('code')).toBeDefined();
    });

    it('getAllChildren', () => {
        subject = new CostCenter('est-id', 'id', 'name', 'code');
        subject.costItemsByCode['type'] = new CostItem('est-id', 'id');
        expect(subject.getAllChildren()).toBeDefined();
    });

    it('recalcOnFieldChange',()=>{
        subject = new CostCenter('est-id', 'id', 'name', 'code');
        expect(subject.recalcOnFieldChange('code', "", "")).toBeDefined();
    });
});
