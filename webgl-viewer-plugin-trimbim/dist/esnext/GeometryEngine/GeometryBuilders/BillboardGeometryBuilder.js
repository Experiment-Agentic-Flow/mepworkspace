import { GeometryBuilder } from "./GeometryBuilder";
import { Trimble } from "../../TrimBim_generated";
import { TrimbimGeometryType } from "../../interfaces";
import { Vector3Const } from "../ThreeMath";
var Fbs = Trimble.Technology.TrimBim.Fbs;
class BillboardGeometryBuilder extends GeometryBuilder {
    prepareModelTypes() {
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickPoint(geometryIndex, ray, frustum);
    }
    pickSurface(geometryIndex, ray) {
        return undefined;
    }
    pickEdge(geometryIndex, ray, frustum) {
        return undefined;
    }
    pickPoint(geometryIndex, ray, frustum) {
        return frustum.containsPoint(Vector3Const.zero) ? [{ point: Vector3Const.zero.clone() }] : undefined;
    }
}
export class TexturedBillboardGeometryBuilder extends BillboardGeometryBuilder {
    constructor() {
        super(...arguments);
        this.geometryType = TrimbimGeometryType.TexturedBillboard;
    }
    build(point, bufferGeometry) {
        bufferGeometry.vertices = new Float32Array(bufferGeometry.verticesLength);
        bufferGeometry.uvs = new Float32Array(bufferGeometry.uvsLength);
        bufferGeometry.pointSizes = new Float32Array(bufferGeometry.pointSizesLength);
        bufferGeometry.uvs[0] = point.leftUpUV().x();
        bufferGeometry.uvs[1] = point.leftUpUV().y();
        bufferGeometry.uvs[2] = point.rightDownUV().x();
        bufferGeometry.uvs[3] = point.rightDownUV().y();
        bufferGeometry.pointSizes[0] = point.leftUpXY().x();
        bufferGeometry.pointSizes[1] = point.leftUpXY().y();
        bufferGeometry.pointSizes[2] = point.rightDownXY().x();
        bufferGeometry.pointSizes[3] = point.rightDownXY().y();
        return bufferGeometry;
    }
    calculateBufferSizes(mesh) {
        return {
            indicesLength: 0,
            verticesLength: 3,
            normalsLength: 0,
            uvsLength: 4,
            pointSizesLength: 4,
            indexPointer: 0,
            vertexPointer: 0
        };
    }
    getGeometryContainer(geometryIndex, buildIfEmpty = true) {
        const billboard = this.geometry.texturedBillboards(geometryIndex);
        const producedType = billboard.IsInWorldUnits() ? 4 /* ATTENUATED_POINT */ : 3 /* POINT */;
        const geometry = this.calculateBufferSizes(billboard);
        if (buildIfEmpty)
            this.build(billboard, geometry);
        return { geometry: geometry, producedType };
    }
}
export class BillboardTextGeometryBuilder extends BillboardGeometryBuilder {
    constructor() {
        super(...arguments);
        this.geometryType = TrimbimGeometryType.BillboardText;
        this.getGeometryContainer = (() => {
            const trbTextStyle = new Fbs.TextStyle();
            return (geometryIndex, buildIfEmpty = true) => {
                const billboardText = this.geometry.billboardTexts(geometryIndex);
                const producedType = 3 /* POINT */;
                const geometry = this.calculateBufferSizes(billboardText);
                // Text and textStyle have to be defined already to avoid consolidation of different
                // BillboardTexts with the same material:
                geometry.text = billboardText.text();
                const textStyleId = billboardText.textStyleId();
                this.geometry.textStyles(textStyleId, trbTextStyle);
                geometry.textStyle = {
                    font: trbTextStyle.font() || "sans-serif",
                    size: trbTextStyle.size() || 14,
                    alignment: trbTextStyle.alignment() || Fbs.AlignmentType.LeftTop,
                    horizontalAlign: trbTextStyle.horizontalAlign() || 0,
                    verticalAlign: trbTextStyle.verticalAlign() || 0,
                };
                if (buildIfEmpty)
                    this.build(billboardText, geometry);
                return { geometry: geometry, producedType };
            };
        })();
    }
    build(point, bufferGeometry) {
        bufferGeometry.vertices = new Float32Array(bufferGeometry.verticesLength);
        bufferGeometry.uvs = new Float32Array(bufferGeometry.uvsLength);
        bufferGeometry.uvs[0] = 0;
        bufferGeometry.uvs[1] = 0;
        bufferGeometry.uvs[2] = 1;
        bufferGeometry.uvs[3] = 1;
        return bufferGeometry;
    }
    calculateBufferSizes(mesh) {
        return {
            indicesLength: 0,
            verticesLength: 3,
            normalsLength: 0,
            uvsLength: 4,
            pointSizesLength: 0,
            indexPointer: 0,
            vertexPointer: 0
        };
    }
}
//# sourceMappingURL=BillboardGeometryBuilder.js.map