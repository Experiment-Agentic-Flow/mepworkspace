import { MEPEstimateCustomPayload } from './estimate';

describe('MEPEstimateCustomPayload', () => {
    it('fromString', () => {
        let subject = MEPEstimateCustomPayload.fromString('{"projectSize":100,"projectUnit":"m2","attributeWbsTypeIds":["wid1"],"alternateWbsTypeIds":["wid2"]}');
        expect(subject).toBeDefined();
        expect(subject.projectSize).toBe(100);
        expect(subject.projectUnit).toBe('m2');
        expect(subject.attributeWbsTypeIds.length).toBe(1);
        expect(subject.alternateWbsTypeIds.length).toBe(1);

        subject = MEPEstimateCustomPayload.fromString('{"projectSize":"100","unitId":"m2","attributeWbsTypeIds":[],"alternateWbsTypeIds":[]}');
        expect(subject).toBeDefined();
        expect(subject.projectSize).toBe(100);
        expect(subject.projectUnit).toBe('m2');
        expect(subject.attributeWbsTypeIds.length).toBe(0);
        expect(subject.alternateWbsTypeIds.length).toBe(0);
    });
});