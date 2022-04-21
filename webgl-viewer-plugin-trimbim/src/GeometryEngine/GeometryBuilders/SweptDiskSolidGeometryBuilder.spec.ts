import { Ray, Vector3 } from "three";
import { expect } from "chai";
import { TrimbimGeometryType } from "../../common";
import { SweptDiskSolidGeometryBuilder } from "./SweptDiskSolidGeometryBuilder";
import { ByteBuffer } from "flatbuffers";
import * as fs from "fs";
import { MAX_16BIT_SIZE } from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import {Model} from "../../TrimBim_generated";

describe("SweptDiskSolidGeometryBuilder", () => {
    let simpleSDS: SweptDiskSolidGeometryBuilder;
    let spiral: SweptDiskSolidGeometryBuilder;

    const EPSILON = 0.00001;
    const expectVectorAlmostEquals = (v1: Vector3, v2: Vector3) => {
        expect(v1.x).to.approximately(v2.x, EPSILON);
        expect(v1.y).to.approximately(v2.y, EPSILON);
        expect(v1.z).to.approximately(v2.z, EPSILON);
    };

    before(async () => {
        const buffer1 = await fs.readFileSync("./packages/webgl-viewer-plugin-trimbim/test/test_models/sweptdisksolid_simple.trb");
        const buf1 = new ByteBuffer(new Uint8Array(buffer1));
        const model = Model.getRootAsModel(buf1);
        simpleSDS = new SweptDiskSolidGeometryBuilder("zzz", model.geometry());
        simpleSDS.createGeometryPrototypes();
    });

    it("should return geometry type SWEPTDISKSOLID", () => {
        expect(simpleSDS.geometryType).to.equal(TrimbimGeometryType.SweptDiskSolid);
    });

    it("should be able to raycast", () => {
        const origin = new Vector3(1.6593926979, 0.0015881971, 0.0017331324);
        const direction = new Vector3(1.3706154630, -0.001170541808, -0.004379327610).sub(origin).normalize();
        const ray = new Ray(origin, direction);
        const hits = simpleSDS.pick(0, ray);
        const p0 = new Vector3(2.55314, 0.0101263, 0.0206508);
        const p1 = new Vector3(0.573329, -0.00878716, -0.0212553);
        const n0 = new Vector3(0, p0.y, p0.z).normalize();
        const n1 = new Vector3(0, p1.y, p1.z).normalize();
        hits.sort((a,b) => b.point.x - a.point.x);

        expect(hits.length).to.eql(2);
        expectVectorAlmostEquals(hits[0].point, p0);
        expectVectorAlmostEquals(hits[1].point, p1);
        expectVectorAlmostEquals(hits[0].normal, n0);
        expectVectorAlmostEquals(hits[1].normal, n1);
    });

    it("should be able to load a large SDS", async () => {
        const buffer = await fs.readFileSync("./packages/webgl-viewer-plugin-trimbim/test/test_models/SweptDiskSolid_spiral_500.trb");
        const buf = new ByteBuffer(new Uint8Array(buffer));
        const model = Model.getRootAsModel(buf);
        spiral = new SweptDiskSolidGeometryBuilder("spiral_largest", model.geometry());
        spiral.createGeometryPrototypes();
    });

    it("should split SDS with large directrix into 16-bit buffers", () => {
        const prototypes = (spiral as any).geometryPrototypes;
        expect(prototypes.length === 3);
        for (const p of prototypes) {
            expect(p.positionsLength / 3 <= MAX_16BIT_SIZE);
            expect(p.positionsLength > 0);
            expect(p.positionsLength % 3 === 0);
            expect(p.positionsLength === p.normalsLength);
        }
    });

    it("should build SDS and allocate buffers", () => {
        const buffers = spiral.getGeometries(0, true);
        for (const p of buffers) {
            expect(p.positions).is.not.undefined
            expect(p.normals).is.not.undefined
            expect(p.indices).is.not.undefined

            expect(p.positions.length === p.positionsLength);
            expect(p.normals.length === p.normalsLength);
            expect(p.indices.length === p.indicesLength);
        }
    });

});
