import { CreateMEPEstimateDto, MEPEstimate, MEPEstimateDto } from './estimate';

describe('MEPEstimate', () => {
    let stringPayload = '{ "estimate": {"jobSize":100,"jobUnit":"m2"}, "wbs": {"attributeWbsTypeIds":["wid1"],"alternateWbsTypeIds":["wid2"]}}';

    describe('constructor', () => {
        it('should create MEPEstimate with no constructor arg', () => {
            let subject = new MEPEstimate();
            expect(subject.name).toBe("");
        });

        it('should create MEPEstimate with constructor arg', () => {
            let dto = new MEPEstimateDto();
            dto.name = "test1";
            dto.customPayload = stringPayload;
            let subject = new MEPEstimate(dto);
            expect(subject.name).toBe("test1");
            expect(subject.name).toBe("test1");
        });
    });

    describe('general', () => {
        it('should set and get estimate properties', () => {
            let dto = new MEPEstimateDto();
            let date = new Date();
            let date2 = new Date(100000);
            dto.id = "id1"
            dto.projectId = "projectId1"
            dto.createdDate = date;
            dto.modifiedDate = date;

            let subject = new MEPEstimate(dto);

            expect(subject.createdOn).toEqual(date);
            subject.createdOn = date2;
            expect(subject.createdOn).toBe(date2);

            expect(subject.lastModifiedOn).toEqual(date);
            subject.lastModifiedOn = date2;
            expect(subject.lastModifiedOn).toEqual(date2);

            subject.name = "name1";
            expect(subject.name).toBe("name1");

            subject.createdBy = "me";
            expect(subject.createdBy).toBe("me");

            subject.lastModifiedBy = "me2";
            expect(subject.lastModifiedBy).toBe("me2");

            subject.id = "id1";
            expect(subject.id).toBe("id1");

            subject.projectId = "id3";
            expect(subject.projectId).toBe("id3");

            subject.setFieldValue("estimateInfo.sections.jobEstimate.jobSize", 100);
            expect(subject.payload.jobEstimate.jobSize).toBe(100);

            subject.setFieldValue("estimateInfo.sections.wbs.alternateBaseEstimateName", "name");
            expect(subject.payload.wbs.alternateBaseEstimateName).toBe("name");

            subject.setFieldValue("estimateInfo.sections.client.stateOrProvince", "NY");
            expect(subject.payload.client.stateOrProvince).toBe("NY");

            subject.setFieldValue("estimateInfo.misc.createdBy", "Bob");
            expect(subject.payload.misc.createdBy).toBe("Bob");

            subject.setFieldValue("random", "test");
            expect(subject["random"]).toBe("test");
        });
    });
});

describe('CreateMEPEstimateDto', () => {
    describe('initPayload', () => {
        it('should preserve estimatorName when initPayload is called', () => {
            let subject = new CreateMEPEstimateDto("Joe Smith", "Hospital");
            expect(subject.name).toBe("Hospital");
            expect(subject.estimatorName).toBe("Joe Smith");

            subject.initPayload(1000, "ft");
            expect(subject.estimatorName).toBe("Joe Smith");

        });
    });
});    
