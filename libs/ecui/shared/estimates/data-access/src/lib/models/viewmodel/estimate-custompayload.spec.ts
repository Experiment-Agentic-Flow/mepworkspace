import { MEPEstimateCustomPayload } from './estimate-custompayload'

describe('MEPEstimateCustomPayload', () => {
    let stringPayload = '{ "estimate": {"projectSize":100,"projectUnit":"m2"}, "wbs": {"attributeWbsTypeIds":["wid1"],"alternateWbsTypeIds":["wid2"]}}';
    let stringPayload2 = '{ "misc": {"createdBy": "me"}, "client": {"address1": "home"}, "estimate": {"projectSize": 100, "projectUnit":"m2"}, "wbs": {"attributeWbsTypeIds":[],"alternateWbsTypeIds":[]}}';
    it('loadFromString', () => {
        let subject = new MEPEstimateCustomPayload();
        subject.loadFromString(stringPayload);
        expect(subject).toBeDefined();
        expect(subject.estimate.projectSize).toBe(100);
        expect(subject.estimate.projectUnit).toBe('m2');
        expect(subject.wbs.attributeWbsTypeIds.length).toBe(1);
        expect(subject.wbs.alternateWbsTypeIds.length).toBe(1);

        subject.loadFromString(stringPayload2);
        expect(subject).toBeDefined();
        expect(subject.estimate.projectSize).toBe(100);
        expect(subject.estimate.projectUnit).toBe('m2');
        expect(subject.wbs.attributeWbsTypeIds.length).toBe(0);
        expect(subject.wbs.alternateWbsTypeIds.length).toBe(0);
    });

    it('toString', () => {
        let subject = new MEPEstimateCustomPayload();
        subject.loadFromString(stringPayload);

        let toString = subject.toString();
        let subject2 = new MEPEstimateCustomPayload();
        subject2.loadFromString(toString);

        expect(subject2.estimate.projectSize).toBe(100);
        expect(subject2.estimate.projectUnit).toBe('m2');
        expect(subject2.wbs.attributeWbsTypeIds.length).toBe(1);
        expect(subject2.wbs.alternateWbsTypeIds.length).toBe(1);
    });

});