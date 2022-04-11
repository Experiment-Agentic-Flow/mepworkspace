import { BRepGeometryBuilder } from "./BRepGeometryBuilder";
import { getTestModel } from "../ModelLoading.spec";
import { Ray, Vector3 } from "three";
import { expect } from "chai";
import { TrimbimGeometryType } from "../../common";

describe("BRepGeometryBuilder", () => {
    let brepsHandler: BRepGeometryBuilder;

    before(async () => {
        const model = await getTestModel("Column_02_AC15.trb");

        brepsHandler = new BRepGeometryBuilder("zzz", model.geometry());
        brepsHandler.createGeometryPrototypes();

        const poly = model.geometry().bReps(0);
        (brepsHandler as any).geometryPrototypes.push(brepsHandler.createGeometryPrototype(poly));
    });

    it("should return geometry type BREP", () => {
        expect(brepsHandler.geometryType).to.equal(TrimbimGeometryType.BRep);
    });

    it("should generate meshes", () => {
        brepsHandler.getGeometries(0);
    });

    it("should be able to raycast", () => {
        const origin = new Vector3(0.05320116257007612, -3.2025307607499465, 4.935651507620476);
        const direction = new Vector3(
            -0.018675660350090658,
            0.9721231270881795,
            -0.23372600516585026
        );
        const ray = new Ray(origin, direction);
        let hits = brepsHandler.pickFace(17, ray);
        expect(hits.length).to.equal(0);

        origin.set(0.05320116257007612, -7.202530760749946, 4.935651507620476);
        direction.set(-0.018675660350090658, 0.9721231270881795, -0.23372600516585026);

        hits = brepsHandler.pickFace(9, ray);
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
});
