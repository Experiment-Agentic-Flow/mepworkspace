import { GeometryBuilder, } from "./GeometryBuilder.js";
import { AlignmentType, TrimbimGeometryType } from "../../public-interfaces.js";
import { Vector3Const } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { BillboardText, TextStyle, TexturedBillboard } from "../../TrimBim_generated/index.js";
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
    geometryType = TrimbimGeometryType.TexturedBillboard;
    snapGeometryType = 2 /* GeometryType.POINT */;
    texturedBillboard = new TexturedBillboard();
    createGeometryPrototypes() {
        for (let i = 0, l = this.geometry.texturedBillboardsLength(); i < l; i++) {
            this.geometry.texturedBillboards(i, this.texturedBillboard);
            const producedType = this.texturedBillboard.isInWorldUnits() ? 3 /* ObjectType.ATTENUATED_POINT */ : 2 /* ObjectType.POINT */;
            this.setGeometryPrototype(i, this.createGeometryPrototype(this.texturedBillboard, producedType));
        }
    }
    build(point, bufferGeometry) {
        bufferGeometry.positions = new Float32Array(bufferGeometry.positionsLength);
        bufferGeometry.pointUvs = new Float32Array(bufferGeometry.pointUvsLength);
        bufferGeometry.pointSizes = new Float32Array(bufferGeometry.pointSizesLength);
        // There is a precedent that TrimBIM textured billboards have a flipped y axis in uv space:
        bufferGeometry.pointUvs[0] = point.leftUpUv().x();
        bufferGeometry.pointUvs[1] = point.rightDownUv().y();
        bufferGeometry.pointUvs[2] = point.rightDownUv().x();
        bufferGeometry.pointUvs[3] = point.leftUpUv().y();
        bufferGeometry.pointSizes[0] = point.leftUpXy().x();
        bufferGeometry.pointSizes[1] = point.leftUpXy().y();
        bufferGeometry.pointSizes[2] = point.rightDownXy().x();
        bufferGeometry.pointSizes[3] = point.rightDownXy().y();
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
    textureManager;
    geometryType = TrimbimGeometryType.BillboardText;
    snapGeometryType = 2 /* GeometryType.POINT */;
    textureDescs;
    billboardText = new BillboardText();
    textStyle = new TextStyle();
    constructor(modelId, geometry, textureManager) {
        super(modelId, geometry);
        this.textureManager = textureManager;
    }
    async createGeometryPrototypes() {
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
            const producedType = isInWorldUnits ? 3 /* ObjectType.ATTENUATED_POINT */ : 2 /* ObjectType.POINT */;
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
        // Currently, the 9 principal TrimBIM text alignments are supported (1-9). 'Invalid' (0) defaults to top-left.
        // The baseline alignments (10-15) are not supported, but they default to their closest corresponding principal
        // alignment.
        let pAlignment;
        switch (textStyle.alignment()) {
            case AlignmentType.Invalid:
                pAlignment = AlignmentType.LeftTop;
                break;
            case AlignmentType.LeftBaseLine:
            case AlignmentType.LeftBottomBaseLine:
                pAlignment = AlignmentType.LeftBottom;
                break;
            case AlignmentType.CenterBaseLine:
            case AlignmentType.CenterBottomBaseLine:
                pAlignment = AlignmentType.CenterBottom;
                break;
            case AlignmentType.RightBaseLine:
            case AlignmentType.RightBottomBaseLine:
                pAlignment = AlignmentType.RightBottom;
                break;
            default:
                pAlignment = textStyle.alignment();
        }
        const hAlign = ~~((pAlignment - 1) / 3) - 1;
        const vAlign = ~~((pAlignment - 1) % 3) - 1;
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