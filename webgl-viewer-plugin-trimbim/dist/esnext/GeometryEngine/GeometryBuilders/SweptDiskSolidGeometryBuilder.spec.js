import { Ray, Vector3 } from "../ThreeMath";
import { expect } from "chai";
import { TrimbimGeometryType } from "../../interfaces";
import { SweptDiskSolidGeometryBuilder } from "./SweptDiskSolidGeometryBuilder";
import { flatbuffers } from "flatbuffers";
import { Trimble } from "../../TrimBim_generated";
import * as fs from "fs";
describe("SweptDiskSolidGeometryBuilder", () => {
    let handler;
    const EPSILON = 0.00001;
    const expectVectorAlmostEquals = (v1, v2) => {
        expect(v1.x).to.approximately(v2.x, EPSILON);
        expect(v1.y).to.approximately(v2.y, EPSILON);
        expect(v1.z).to.approximately(v2.z, EPSILON);
    };
    before(async () => {
        const buffer1 = await fs.readFileSync("./packages/TrimbimPlugin/test/test_models/sweptdisksolid_simple.trb");
        const buf1 = new flatbuffers.ByteBuffer(new Uint8Array(buffer1));
        const model = Trimble.Technology.TrimBim.Fbs.Model.getRootAsModel(buf1);
        handler = new SweptDiskSolidGeometryBuilder(model.geometry());
        const sds = model.geometry().sweptDiskSolids(0);
        handler.buffers.push(handler.calculateBufferSizes(sds));
    });
    it("should return geometry type SWEPTDISKSOLID", () => {
        expect(handler.geometryType).to.equal(TrimbimGeometryType.SweptDiskSolid);
    });
    it("should be able to raycast", () => {
        const origin = new Vector3(1.6593926979, 0.0015881971, 0.0017331324);
        const direction = new Vector3(1.3706154630, -0.001170541808, -0.004379327610).sub(origin).normalize();
        const ray = new Ray(origin, direction);
        const hits = handler.pickSurface(0, ray);
        const p0 = new Vector3(2.55314, 0.0101263, 0.0206508);
        const p1 = new Vector3(0.573329, -0.00878716, -0.0212553);
        const n0 = new Vector3(0, p0.y, p0.z).normalize();
        const n1 = new Vector3(0, p1.y, p1.z).normalize();
        hits.sort((a, b) => b.point.x - a.point.x);
        expect(hits.length).to.eql(2);
        expectVectorAlmostEquals(hits[0].point, p0);
        expectVectorAlmostEquals(hits[1].point, p1);
        expectVectorAlmostEquals(hits[0].normal, n0);
        expectVectorAlmostEquals(hits[1].normal, n1);
    });
});
//# sourceMappingURL=SweptDiskSolidGeometryBuilder.spec.js.map