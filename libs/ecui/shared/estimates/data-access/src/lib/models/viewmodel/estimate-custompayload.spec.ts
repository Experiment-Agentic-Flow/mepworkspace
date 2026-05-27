import { MEPEstimateCustomPayload } from './mep-estimate-custom-payload'

describe('MEPEstimateCustomPayload', () => {
  let stringPayload = '{ "jobEstimate": {"jobSize":100,"jobUnit":"m2"}, "wbs": {"attributeWbsTypeIds":["wid1"],"alternateWbsTypeIds":["wid2"]}}';
  let stringPayload2 = '{ "misc": {"createdBy": "me"}, "client": {"address1": "home"}, "jobEstimate": {"jobSize": 100, "jobUnit":"m2"}, "wbs": {"attributeWbsTypeIds":[],"alternateWbsTypeIds":[]}}';

  describe('loadFromString', () => {
    it('loadFromString', () => {
      let subject = new MEPEstimateCustomPayload();
      subject.loadFromString(stringPayload);
      expect(subject).toBeDefined();
      expect(subject.jobEstimate.jobSize).toBe(100);
      expect(subject.jobEstimate.jobUnit).toBe('m2');
      expect(subject.wbs.attributeWbsTypeIds.length).toBe(1);
      expect(subject.wbs.alternateWbsTypeIds.length).toBe(1);

      subject.loadFromString(stringPayload2);
      expect(subject).toBeDefined();
      expect(subject.jobEstimate.jobSize).toBe(100);
      expect(subject.jobEstimate.jobUnit).toBe('m2');
      expect(subject.wbs.attributeWbsTypeIds.length).toBe(0);
      expect(subject.wbs.alternateWbsTypeIds.length).toBe(0);
    });
  });

  describe('toString', () => {
    it('toString', () => {
      let subject = new MEPEstimateCustomPayload();
      subject.loadFromString(stringPayload);

      let toString = subject.toString();
      let subject2 = new MEPEstimateCustomPayload();
      subject2.loadFromString(toString);

      expect(subject2.jobEstimate.jobSize).toBe(100);
      expect(subject2.jobEstimate.jobUnit).toBe('m2');
      expect(subject2.wbs.attributeWbsTypeIds.length).toBe(1);
      expect(subject2.wbs.alternateWbsTypeIds.length).toBe(1);
    });
  });
});
