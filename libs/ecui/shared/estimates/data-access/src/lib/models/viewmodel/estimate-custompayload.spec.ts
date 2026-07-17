import { MEPEstimateCustomPayload } from './mep-estimate-custom-payload';

describe('MEPEstimateCustomPayload', () => {
  const wbsPayload =
    '{ "jobEstimate": {"jobSize":100,"jobUnit":"m2"}, "wbs": {"attributeWbsTypeIds":["wid1"],"alternateWbsTypeIds":["wid2"]}}';
  const fullPayload =
    '{ "misc": {"createdBy": "me"}, "client": {"address1": "home"}, "jobEstimate": {"jobSize": 100, "jobUnit":"m2"}, "wbs": {"attributeWbsTypeIds":[],"alternateWbsTypeIds":[]}}';

  describe('constructor', () => {
    it('should initialize with default empty sections when no payload is provided', () => {
      const subject = new MEPEstimateCustomPayload();
      expect(subject.misc).toBeDefined();
      expect(subject.wbs).toBeDefined();
      expect(subject.jobEstimate).toBeDefined();
      expect(subject.client).toBeDefined();
      expect(subject.misc.createdBy).toBe('');
      expect(subject.jobEstimate.jobSize).toBe(0);
      expect(subject.wbs.attributeWbsTypeIds).toEqual([]);
    });

    it('should load payload data when a string payload is provided to the constructor', () => {
      const subject = new MEPEstimateCustomPayload(wbsPayload);
      expect(subject.jobEstimate.jobSize).toBe(100);
      expect(subject.jobEstimate.jobUnit).toBe('m2');
      expect(subject.wbs.attributeWbsTypeIds).toEqual(['wid1']);
      expect(subject.wbs.alternateWbsTypeIds).toEqual(['wid2']);
    });
  });

  describe('loadFromString', () => {
    it('should populate jobEstimate and wbs sections when payload contains those sections', () => {
      const subject = new MEPEstimateCustomPayload();
      subject.loadFromString(wbsPayload);
      expect(subject.jobEstimate.jobSize).toBe(100);
      expect(subject.jobEstimate.jobUnit).toBe('m2');
      expect(subject.wbs.attributeWbsTypeIds).toEqual(['wid1']);
      expect(subject.wbs.alternateWbsTypeIds).toEqual(['wid2']);
    });

    it('should populate misc and client sections when payload contains those sections', () => {
      const subject = new MEPEstimateCustomPayload();
      subject.loadFromString(fullPayload);
      expect(subject.misc.createdBy).toBe('me');
      expect(subject.client.address1).toBe('home');
      expect(subject.jobEstimate.jobSize).toBe(100);
      expect(subject.wbs.attributeWbsTypeIds).toEqual([]);
    });

    it('should overwrite existing values when loadFromString is called a second time with a different payload', () => {
      const subject = new MEPEstimateCustomPayload();
      subject.loadFromString(wbsPayload);
      expect(subject.wbs.attributeWbsTypeIds).toEqual(['wid1']);
      expect(subject.wbs.alternateWbsTypeIds).toEqual(['wid2']);

      subject.loadFromString(fullPayload);
      expect(subject.wbs.attributeWbsTypeIds).toEqual([]);
      expect(subject.wbs.alternateWbsTypeIds).toEqual([]);
      expect(subject.jobEstimate.jobSize).toBe(100);
      expect(subject.jobEstimate.jobUnit).toBe('m2');
      expect(subject.misc.createdBy).toBe('me');
      expect(subject.client.address1).toBe('home');
    });
  });

  describe('toString', () => {
    it('should produce a JSON string that can be round-tripped back through loadFromString when called', () => {
      const subject = new MEPEstimateCustomPayload();
      subject.loadFromString(wbsPayload);

      const serialized = subject.toString();
      const subject2 = new MEPEstimateCustomPayload();
      subject2.loadFromString(serialized);

      expect(subject2.jobEstimate.jobSize).toBe(100);
      expect(subject2.jobEstimate.jobUnit).toBe('m2');
      expect(subject2.wbs.attributeWbsTypeIds).toEqual(['wid1']);
      expect(subject2.wbs.alternateWbsTypeIds).toEqual(['wid2']);
    });

    it('should include all non-empty section properties in the serialized output when payload has misc and client data', () => {
      const subject = new MEPEstimateCustomPayload();
      subject.loadFromString(fullPayload);

      const parsed = JSON.parse(subject.toString());

      expect(parsed.misc.createdBy).toBe('me');
      expect(parsed.client.address1).toBe('home');
      expect(parsed.jobEstimate.jobSize).toBe(100);
      expect(parsed.jobEstimate.jobUnit).toBe('m2');
    });
  });
});
