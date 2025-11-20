import { BRepGeometryBuilder } from "./BRepGeometryBuilder.js";
import { getTestModel } from "../ModelLoading.spec.js";
import { Ray, Vector3 } from "three";
import { expect } from "chai";
import { TrimbimGeometryType } from "../../public-interfaces.js";
describe("BRepGeometryBuilder", () => {
    let brepBuilder;
    before(async () => {
        const model = await getTestModel("Column_02_AC15.trb");
        brepBuilder = new BRepGeometryBuilder("zzz", model.geometry());
        brepBuilder.trimbimSettings = {};
        brepBuilder.createGeometryPrototypes();
    });
    it("should return geometry type BREP", () => {
        expect(brepBuilder.geometryType).to.equal(TrimbimGeometryType.BRep);
    });
    it("should generate meshes", () => {
        brepBuilder.getGeometries(0);
    });
    it("should be able to raycast", () => {
        const origin = new Vector3(0.05320116257007612, -3.2025307607499465, 4.935651507620476);
        const direction = new Vector3(-0.018675660350090658, 0.9721231270881795, -0.23372600516585026);
        const ray = new Ray(origin, direction);
        let hits = brepBuilder.pickFace(17, ray);
        expect(hits.length).to.equal(0);
        origin.set(0.05320116257007612, -7.202530760749946, 4.935651507620476);
        direction.set(-0.018675660350090658, 0.9721231270881795, -0.23372600516585026);
        hits = brepBuilder.pickFace(9, ray);
        expect(hits.length).to.equal(2);
        expect(hits[0]).to.eql({
            normal: new Vector3(0, -1, 0),
            point: new Vector3(-0.07460199453184865, -0.550000011920929, 3.3361942034576577)
        });
        expect(hits[1]).to.eql({
            normal: new Vector3(0, 0.7071067109417923, -0.7071068514312957),
            point: new Vector3(-0.09297324792703135, 0.40627783658725836, 3.106277853221358)
        });
    });
    it("should parse complex brep", async () => {
        const model = await getTestModel("complex-brep.trb");
        const brepBuilder = new BRepGeometryBuilder("", model.geometry());
        brepBuilder.trimbimSettings = {};
        brepBuilder.createGeometryPrototypes();
        const geometry = brepBuilder.getGeometries(0);
        expect(geometry.indicesLength).to.equal(78972);
        expect(geometry.indices.length).to.equal(78972);
        expect(geometry.positionsLength).to.equal(74844);
        expect(geometry.normalsLength).to.equal(74844);
    });
    it("large brep is split into multiple geometries", async () => {
        brepBuilder.maxVertexLength = 1000;
        brepBuilder.createGeometryPrototypes();
        const prototypes = brepBuilder.geometryPrototypes.get(brepBuilder.getCacheKey(21, 0 /* LODLevel.Full */));
        expect(prototypes.length).to.equal(8);
        expect(prototypes[0].positionsLength).to.equal(2997);
        const geometries = brepBuilder.getGeometries(21);
        expect(geometries.length).to.equal(8);
        expect(geometries[0].positionsLength).to.equal(2997);
        expect(geometries[0].positions.length).to.equal(2997);
    });
});
//# sourceMappingURL=BRepGeometryBuilder.spec.js.map