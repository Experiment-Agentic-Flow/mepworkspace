import { MEPEstimateCustomPayload } from './estimate';

describe('MEPEstimateCustomPayload', () => {
    it('fromString', () => {
        let subject = MEPEstimateCustomPayload.fromString('{"projectSize":100,"projectUnit":"m2","attributeWbsTypeIds":["6574b97f-8445-43dc-9a80-3094c35138c2"]}');
        expect(subject).toBeDefined();
        expect(subject.projectSize).toBe(100);
        expect(subject.projectUnit).toBe('m2');
        expect(subject.attributeWbsTypeIds.length).toBe(1);

        subject = MEPEstimateCustomPayload.fromString('{"projectSize":"100","unitId":"m2","attributeWbsTypeIds":[]}');
        expect(subject).toBeDefined();
        expect(subject.projectSize).toBe(100);
        expect(subject.projectUnit).toBe('m2');
        expect(subject.attributeWbsTypeIds.length).toBe(0);
    });
});