import { TypeId } from '@hcworkspace/ecui/shared/estimates/feature';
import { ChangeMethod } from  '@hcworkspace/ecui/utils-common-model';
import { WbsHierarchy } from './WbsHierarchy';

describe('WbsHierarchy', () => {
    let subject: WbsHierarchy;

    it('should create', () => {
        subject = new WbsHierarchy('est-id', 'id', 'id');
        expect(subject).toBeDefined();
        expect(subject.typeDisplayName).toBeDefined();
        expect(subject.fieldChangeAllowed(undefined, ChangeMethod.CellEdit)).toBeTruthy();
    });

    it('defaultRecord', () => {
        subject = WbsHierarchy.defaultRecord();
        expect(subject).toBeDefined();
        expect(subject.defaultObjectKeys()).toBeDefined();

        subject.setFieldValue('code', 'code');
        expect(subject.getFieldValue('code')).toBeDefined();
    });

    it('getAllChildren', () => {
        subject = new WbsHierarchy('est-id', 'id', 'id');
        expect(subject.getAllChildren('type-id')).toBeDefined();
        expect(subject.getAllChildren(TypeId.WbsType)).toBeDefined();

        const dto = subject.toDto();
        subject.fromDto(dto);

        const subject1 = new WbsHierarchy('est-id', 'id', 'id');
        const dto1 = subject1.toDto(true);
        subject1.fromDto(dto1,true);
        expect(subject1.name).toEqual('id');
    });

    it('recalcOnFieldChange',()=>{
        subject = new WbsHierarchy('est-id', 'id', undefined,'1');

        expect(subject.recalcOnFieldChange('code', "", "")).toBeDefined();
    });
});
