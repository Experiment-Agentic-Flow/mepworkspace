import { GeometryBuilder, } from "./GeometryBuilder";
import { AlignmentType, TrimbimGeometryType } from "../../common";
import { Vector3Const } from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import { BillboardText, TextStyle, TexturedBillboard } from "../../TrimBim_generated";
class BillboardGeometryBuilder extends GeometryBuilder {
    createGeometryPrototype(mesh, objectType) {
        return {
            objectType: objectType,
            positionsLength: 3,
            pointUvsLength: 4,
            pointSizesLength: 4
        };
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickPoint(geometryIndex, ray, frustum);
    }
    pickFace(geometryIndex, ray) {
        return;
    }
    pickLine(geometryIndex, ray, frustum) {
        return;
    }
    pickPoint(geometryIndex, ray, frustum) {
        return frustum.containsPoint(Vector3Const.zero) ? [{ point: Vector3Const.zero.clone() }] : undefined;
    }
}
export class TexturedBillboardGeometryBuilder extends BillboardGeometryBuilder {
    constructor() {
        super(...arguments);
        this.geometryType = TrimbimGeometryType.TexturedBillboard;
        this.snapGeometryType = 2 /* POINT */;
        this.texturedBillboard = new TexturedBillboard();
    }
    createGeometryPrototypes() {
        this.initGeometryCache(this.geometry.texturedBillboardsLength());
        for (let i = 0, l = this.geometry.texturedBillboardsLength(); i < l; i++) {
            this.geometry.texturedBillboards(i, this.texturedBillboard);
            const producedType = this.texturedBillboard.IsInWorldUnits() ? 3 /* ATTENUATED_POINT */ : 2 /* POINT */;
            this.setGeometryPrototype(i, this.createGeometryPrototype(this.texturedBillboard, producedType));
        }
    }
    build(point, bufferGeometry) {
        bufferGeometry.positions = new Float32Array(bufferGeometry.positionsLength);
        bufferGeometry.pointUvs = new Float32Array(bufferGeometry.pointUvsLength);
        bufferGeometry.pointSizes = new Float32Array(bufferGeometry.pointSizesLength);
        // There is a precedent that TrimBIM textured billboards have a flipped y axis in uv space:
        bufferGeometry.pointUvs[0] = point.leftUpUV().x();
        bufferGeometry.pointUvs[1] = point.rightDownUV().y();
        bufferGeometry.pointUvs[2] = point.rightDownUV().x();
        bufferGeometry.pointUvs[3] = point.leftUpUV().y();
        bufferGeometry.pointSizes[0] = point.leftUpXY().x();
        bufferGeometry.pointSizes[1] = point.leftUpXY().y();
        bufferGeometry.pointSizes[2] = point.rightDownXY().x();
        bufferGeometry.pointSizes[3] = point.rightDownXY().y();
    }
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (!geometry.positions && buildIfEmpty) {
            this.geometry.texturedBillboards(geometryIndex, this.texturedBillboard);
            this.build(this.texturedBillboard, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }
}
const MIN_ATTENUATED_FONT_SIZE = 32;
export class BillboardTextGeometryBuilder extends BillboardGeometryBuilder {
    constructor(modelId, geometry, textureManager) {
        super(modelId, geometry);
        this.textureManager = textureManager;
        this.geometryType = TrimbimGeometryType.BillboardText;
        this.snapGeometryType = 2 /* POINT */;
        this.billboardText = new BillboardText();
        this.textStyle = new TextStyle();
    }
    async createGeometryPrototypes() {
        this.initGeometryCache(this.geometry.billboardTextsLength());
        const texts = new Array(this.geometry.billboardTextsLength());
        const fontStyles = new Array(this.geometry.billboardTextsLength());
        for (let i = 0, l = this.geometry.billboardTextsLength(); i < l; i++) {
            this.geometry.billboardTexts(i, this.billboardText);
            this.geometry.textStyles(this.billboardText.textStyleId(), this.textStyle);
            const isInWorldUnits = !!(this.textStyle.options() & 0x1);
            texts[i] = this.billboardText.text();
            fontStyles[i] = {
                font: this.textStyle.font(),
                size: isInWorldUnits ? Math.max(this.textStyle.size(), MIN_ATTENUATED_FONT_SIZE) : this.textStyle.size(),
                underlined: !!(this.textStyle.options() & 0x2),
            };
        }
        this.textureDescs = await this.textureManager.sendTexts(texts, fontStyles);
        for (let i = 0, l = this.geometry.billboardTextsLength(); i < l; i++) {
            this.geometry.billboardTexts(i, this.billboardText);
            this.geometry.textStyles(this.billboardText.textStyleId(), this.textStyle);
            const isInWorldUnits = !!(this.textStyle.options() & 0x1);
            const producedType = isInWorldUnits ? 3 /* ATTENUATED_POINT */ : 2 /* POINT */;
            const geometry = this.createGeometryPrototype(this.billboardText, producedType);
            const desc = this.textureDescs[i];
            if (isInWorldUnits) {
                // For attenuated billboard texts, if the font size is small, then it has been scaled up
                // to make the text visible, and thus the point must be scaled down again by the same
                // amount:
                const sizeCoefficient = this.textStyle.size() / MIN_ATTENUATED_FONT_SIZE;
                desc.width *= sizeCoefficient;
                desc.height *= sizeCoefficient;
            }
            geometry.textureId = desc.textureId;
            this.setGeometryPrototype(i, geometry);
        }
    }
    build(billboardText, geometry) {
        geometry.positions = new Float32Array(geometry.positionsLength);
        geometry.pointUvs = new Float32Array(geometry.pointUvsLength);
        geometry.pointSizes = new Float32Array(geometry.pointSizesLength);
        return geometry;
    }
    buildText(billboardText, textStyle, textIndex, geometry) {
        this.build(billboardText, geometry);
        const desc = this.textureDescs[textIndex];
        // Currently only supporting the 9 principal alignments. Defaulting to top-left.
        const alignment = (1 <= this.textStyle.alignment() && this.textStyle.alignment() <= 9) ?
            this.textStyle.alignment() : AlignmentType.LeftTop;
        const hAlign = ~~((alignment - 1) / 3) - 1;
        const vAlign = ~~((alignment - 1) % 3) - 1;
        const hOffset = hAlign - 2 * this.textStyle.horizontalAlign();
        const vOffset = vAlign - 2 * this.textStyle.verticalAlign();
        geometry.pointUvs.set(desc.pointUvs);
        geometry.pointSizes[0] = -0.5 * (desc.width + desc.width * hOffset);
        geometry.pointSizes[1] = -0.5 * (desc.height + desc.height * vOffset);
        geometry.pointSizes[2] = 0.5 * (desc.width - desc.width * hOffset);
        geometry.pointSizes[3] = 0.5 * (desc.height - desc.height * vOffset);
    }
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (!geometry.positions && buildIfEmpty) {
            this.geometry.billboardTexts(geometryIndex, this.billboardText);
            this.geometry.textStyles(this.billboardText.textStyleId(), this.textStyle);
            this.buildText(this.billboardText, this.textStyle, geometryIndex, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }
}
//# sourceMappingURL=BillboardGeometryBuilder.js.map