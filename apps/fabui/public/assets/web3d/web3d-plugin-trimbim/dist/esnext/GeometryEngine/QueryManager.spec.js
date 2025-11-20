import { QueryManager } from "./QueryManager.js";
import { getTestModel } from "./ModelLoading.spec.js";
import { UUID } from "../UUID.js";
import { expect } from "chai";
describe("QueryManager", () => {
    let queryManager;
    const IFCGUIDs = [
        "3q2m3rU6X1UQrHmviuGZkB",
        "0UyMNQ8Hn20hiUMLKuTKrh",
        "2exUVW1orETBH5T8CvTJls",
        "1jQPhQDjrFYxfNIA3s2iud"
    ];
    before(async () => {
        const model = await getTestModel("Column_02_AC15.trb");
        queryManager = new QueryManager(model, undefined, undefined);
    });
    it("should convert static ids to entityIds", () => {
        let entityIds = queryManager.getEntityIdsFromGuids(IFCGUIDs);
        expect(entityIds).to.deep.equal([12, 21, 5, 14]);
        entityIds = queryManager.getEntityIdsFromGuids([
            "e0164c0c-0cf7-4c3d-bde3-ef84027d925b"
        ]);
        expect(entityIds[0]).to.equal(17);
    });
    it("should get entities ids from entityIds", () => {
        const entityIds = [12, 21, 5, 14];
        const entitites = queryManager.getEntitiesFromIds([12, 21, 5, 14]);
        for (let i = 0, l = entityIds.length; i < l; i++) {
            expect(entitites[i].id).to.equal(entityIds[i]);
        }
    });
    it("should be able to fetch entity information", () => {
        const entity = queryManager.getEntity(17);
        expect(entity.class).to.equal("IFCCOLUMN");
        expect(entity.identifierType).to.equal(0);
        expect(entity.identifier.toString()).to.equal("e0164c0c-0cf7-4c3d-bde3-ef84027d925b");
    });
    it("should return product information", () => {
        const entityId = 17;
        const productId = queryManager.getProductId(entityId);
        const product = queryManager.getProduct(productId);
        expect(product.name).to.equal("Column_10");
        expect(product.objectType).to.equal("CHP-RS");
    });
    it("non existing product is undefined", () => {
        expect(queryManager.getProductId(76876876876876876876)).undefined;
        expect(queryManager.getProduct(undefined)).undefined;
    });
    it("should return properties", () => {
        const entityId = 17;
        const propertySetIds = queryManager.getPropertySetIdsFromEntity(entityId);
        const properties = [];
        for (const propertySetId of propertySetIds) {
            properties.push(queryManager.getPropertySet(propertySetId));
        }
        expect(properties).to.have.length(5);
        expect(properties[1].name).to.equal("AC_Pset_RenovationAndPhasing");
        expect(properties[1].properties[0].name).to.equal("Renovation Status");
        expect(properties[1].properties[0].value).to.equal("Existing");
        expect(properties[1].properties[0].type).to.equal(5);
    });
    it("should convert uuids", () => {
        const uuids = IFCGUIDs.map(id => new UUID({ ifcGuid: id }));
        const reconverted = uuids.map(uuid => uuid.ifcGuid);
        expect(reconverted).to.deep.equal(IFCGUIDs);
    });
});
//# sourceMappingURL=QueryManager.spec.js.map