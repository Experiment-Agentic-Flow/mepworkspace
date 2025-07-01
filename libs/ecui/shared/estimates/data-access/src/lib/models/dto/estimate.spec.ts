import { CreateMEPEstimateDto, MEPEstimate, MEPEstimateCustomPayload, MEPEstimateDto } from './estimate';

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

describe('MEPEstimate', () => {
    let stringPayload = '{ "estimate": {"projectSize":100,"projectUnit":"m2"}, "wbs": {"attributeWbsTypeIds":["wid1"],"alternateWbsTypeIds":["wid2"]}}';

    it('MEPEstimate empty', () => {
        let subject = new MEPEstimate();
        expect(subject.name).toBe("");
    });

    it('MEPEstimate basic create', () => {
        let dto = new MEPEstimateDto();
        dto.name = "test1";
        dto.customPayload = stringPayload;
        let subject = new MEPEstimate(dto);
        expect(subject.name).toBe("test1");
        expect(subject.name).toBe("test1");
        
    });

    it('MEPEstimate more', () => {
        let dto = new MEPEstimateDto();
        let date = new Date();
        let date2 = new Date(100000);
        dto.id = "id1"
        dto.projectId = "projectId1"
        dto.createdDate = date;
        dto.modifiedDate = date;

        let subject = new MEPEstimate(dto);

        expect(subject.createdOn).toBe(date);
        subject.createdOn = date2;
        expect(subject.createdOn).toBe(date2);

        expect(subject.lastModifiedOn).toBe(date);
        subject.lastModifiedOn = date2;
        expect(subject.lastModifiedOn).toBe(date2);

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

        subject.setFieldValue("estimateInfo.sections.estimate.projectSize", 100);
        expect(subject.payload.estimate.projectSize).toBe(100);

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

describe('CreateMEPEstimateDto', () => {
    let stringPayload = '{ "estimate": {"projectSize":100,"projectUnit":"m2"}, "wbs": {"attributeWbsTypeIds":["wid1"],"alternateWbsTypeIds":["wid2"]}}';

    it('CreateMEPEstimateDto', () => {
        let subject = new CreateMEPEstimateDto("Joe Smith", "Hospital");
        expect(subject.name).toBe("Hospital");
        expect(subject.estimatorName).toBe("Joe Smith");

        subject.initPayload(1000, "ft");
        expect(subject.estimatorName).toBe("Joe Smith");

    });
});    
