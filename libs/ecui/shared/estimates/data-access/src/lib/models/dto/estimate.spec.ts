import { CreateMEPEstimateDto } from './create-mep-estimate-dto';
import { MEPEstimate } from './mep-estimate';
import { MEPEstimateDto } from './mep-estimate-dto';

describe('MEPEstimate', () => {
  // stringPayload uses "estimate" key (not "jobEstimate"), so loadFromString will load only wbs section
  const stringPayload =
    '{ "estimate": {"jobSize":100,"jobUnit":"m2"}, "wbs": {"attributeWbsTypeIds":["wid1"],"alternateWbsTypeIds":["wid2"]}}';

  describe('constructor', () => {
    it('should initialize with empty defaults when created without a constructor arg', () => {
      const subject = new MEPEstimate();
      expect(subject.name).toBe('');
      expect(subject.payload).toBeTruthy();
      expect(subject.payload.jobEstimate.jobSize).toBe(0);
      expect(subject.payload.wbs.attributeWbsTypeIds).toEqual([]);
    });

    it('should initialize from dto and parse wbs from customPayload when created with a constructor arg', () => {
      const dto = new MEPEstimateDto();
      dto.name = 'test1';
      dto.id = 'dto-id';
      dto.projectId = 'dto-project';
      dto.customPayload = stringPayload;
      const subject = new MEPEstimate(dto);
      expect(subject.name).toBe('test1');
      expect(subject.id).toBe('dto-id');
      expect(subject.projectId).toBe('dto-project');
      // wbs section is loaded (key matches); "estimate" key is not recognized so jobEstimate stays at defaults
      expect(subject.payload.wbs.attributeWbsTypeIds).toEqual(['wid1']);
      expect(subject.payload.wbs.alternateWbsTypeIds).toEqual(['wid2']);
      expect(subject.payload.jobEstimate.jobSize).toBe(0);
    });
  });

  describe('general', () => {
    it('should set and get estimate properties when properties are assigned', () => {
      const dto = new MEPEstimateDto();
      const date = new Date();
      const date2 = new Date(100000);
      dto.id = 'id1';
      dto.projectId = 'projectId1';
      dto.createdDate = date;
      dto.modifiedDate = date;

      const subject = new MEPEstimate(dto);

      // verify initial mappings from dto
      expect(subject.id).toBe('id1');
      expect(subject.projectId).toBe('projectId1');

      expect(subject.createdOn).toEqual(date);
      subject.createdOn = date2;
      expect(subject.createdOn).toBe(date2);

      expect(subject.lastModifiedOn).toEqual(date);
      subject.lastModifiedOn = date2;
      expect(subject.lastModifiedOn).toEqual(date2);

      subject.name = 'name1';
      expect(subject.name).toBe('name1');

      subject.createdBy = 'me';
      expect(subject.createdBy).toBe('me');

      subject.lastModifiedBy = 'me2';
      expect(subject.lastModifiedBy).toBe('me2');

      subject.id = 'id1';
      expect(subject.id).toBe('id1');

      subject.projectId = 'id3';
      expect(subject.projectId).toBe('id3');

      subject.setFieldValue('estimateInfo.sections.jobEstimate.jobSize', 100);
      expect(subject.payload.jobEstimate.jobSize).toBe(100);

      subject.setFieldValue('estimateInfo.sections.wbs.alternateBaseEstimateName', 'name');
      expect(subject.payload.wbs.alternateBaseEstimateName).toBe('name');

      subject.setFieldValue('estimateInfo.sections.client.stateOrProvince', 'NY');
      expect(subject.payload.client.stateOrProvince).toBe('NY');

      subject.setFieldValue('estimateInfo.misc.createdBy', 'Bob');
      expect(subject.payload.misc.createdBy).toBe('Bob');

      subject.setFieldValue('random', 'test');
      expect(subject['random']).toBe('test');
    });
  });
});

describe('CreateMEPEstimateDto', () => {
  describe('initPayload', () => {
    it('should preserve estimatorName and serialize job size and unit when initPayload is called', () => {
      const subject = new CreateMEPEstimateDto('Joe Smith', 'Hospital');
      expect(subject.name).toBe('Hospital');
      expect(subject.estimatorName).toBe('Joe Smith');
      expect(subject.projectId).toBeUndefined();

      subject.initPayload(1000, 'ft');

      expect(subject.estimatorName).toBe('Joe Smith');
      expect(subject.customPayload).toBeTruthy();

      const parsedPayload = JSON.parse(subject.customPayload);
      expect(parsedPayload.jobEstimate.jobSize).toBe(1000);
      expect(parsedPayload.jobEstimate.jobUnit).toBe('ft');
    });

    it('should set projectId when provided as constructor arg', () => {
      const subject = new CreateMEPEstimateDto('Jane Doe', 'Clinic', 'proj-42');
      expect(subject.name).toBe('Clinic');
      expect(subject.estimatorName).toBe('Jane Doe');
      expect(subject.projectId).toBe('proj-42');
    });
  });
});
