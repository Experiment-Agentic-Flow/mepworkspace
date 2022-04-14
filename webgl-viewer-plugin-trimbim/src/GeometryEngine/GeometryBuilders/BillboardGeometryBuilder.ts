import {GeometryBuilder, GeometryData, GeometryDataPrototype,} from "./GeometryBuilder";
import {HitPoint} from "../HitPoint";
import {ObjectType} from "../../Model/ModelBuilderTypes";
import {AlignmentType, TrimbimGeometryType} from "../../common";
import {Frustum, Ray} from "three";
import {GeometryType} from "@technology/webgl-viewer/dist/esnext/common";
import {FontStyle, TextTextureDescription} from "../WorkerMessages";
import {TextureManager} from "../TextureManager";
import {Vector3Const} from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import {BillboardText, ModelGeometry, TextStyle, TexturedBillboard} from "../../TrimBim_generated";

abstract class BillboardGeometryBuilder extends GeometryBuilder {
    abstract override readonly geometryType: TrimbimGeometryType;

    createGeometryPrototype(mesh: any, objectType: ObjectType): GeometryDataPrototype {
        return {
            objectType: objectType,
            positionsLength: 3,
            pointUvsLength: 4,
            pointSizesLength: 4
        };
    }

    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return this.pickPoint(geometryIndex, ray, frustum);
    }

    pickFace(geometryIndex: number, ray: Ray): HitPoint[] {
        return;
    }

    pickLine(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return;
    }

    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return frustum.containsPoint(Vector3Const.zero) ? [{point: Vector3Const.zero.clone()}] : undefined;
    }
}

export class TexturedBillboardGeometryBuilder extends BillboardGeometryBuilder {
    override readonly geometryType = TrimbimGeometryType.TexturedBillboard;
    override readonly snapGeometryType = GeometryType.POINT;

    private texturedBillboard = new TexturedBillboard();

    createGeometryPrototypes(): void {
        this.initGeometryCache(this.geometry.texturedBillboardsLength());
        for (let i = 0, l = this.geometry.texturedBillboardsLength(); i < l; i++) {
            this.geometry.texturedBillboards(i, this.texturedBillboard);
            const producedType = this.texturedBillboard.IsInWorldUnits() ? ObjectType.ATTENUATED_POINT : ObjectType.POINT;
            this.setGeometryPrototype(i, this.createGeometryPrototype(this.texturedBillboard, producedType));
        }
    }

    build(
        point: TexturedBillboard,
        bufferGeometry: GeometryData
    ): void {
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

    getGeometries(geometryIndex: number, buildIfEmpty: boolean = true): GeometryData {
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
    override readonly geometryType = TrimbimGeometryType.BillboardText;
    override readonly snapGeometryType = GeometryType.POINT;

    private textureDescs: TextTextureDescription[];
    private billboardText = new BillboardText();
    private textStyle = new TextStyle();

    constructor(modelId: string, geometry: ModelGeometry, private textureManager: TextureManager) {
        super(modelId, geometry);
    }

    async createGeometryPrototypes(): Promise<void> {
        this.initGeometryCache(this.geometry.billboardTextsLength());

        const texts = new Array<string>(this.geometry.billboardTextsLength());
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
            } as FontStyle;
        }
        this.textureDescs = await this.textureManager.sendTexts(texts, fontStyles);

        for (let i = 0, l = this.geometry.billboardTextsLength(); i < l; i++) {
            this.geometry.billboardTexts(i, this.billboardText);
            this.geometry.textStyles(this.billboardText.textStyleId(), this.textStyle);
            const isInWorldUnits = !!(this.textStyle.options() & 0x1);
            const producedType = isInWorldUnits ? ObjectType.ATTENUATED_POINT : ObjectType.POINT;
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

    protected build(billboardText: BillboardText, geometry: GeometryData): GeometryData {
        geometry.positions = new Float32Array(geometry.positionsLength);
        geometry.pointUvs = new Float32Array(geometry.pointUvsLength);
        geometry.pointSizes = new Float32Array(geometry.pointSizesLength);
        return geometry;
    }

    protected buildText(billboardText: BillboardText, textStyle: TextStyle, textIndex: number, geometry: GeometryData): void {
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

        geometry.pointSizes[0] = -0.5   * (desc.width     + desc.width    * hOffset);
        geometry.pointSizes[1] = -0.5   * (desc.height    + desc.height   * vOffset);
        geometry.pointSizes[2] = 0.5    * (desc.width     - desc.width    * hOffset);
        geometry.pointSizes[3] = 0.5    * (desc.height    - desc.height   * vOffset);
    }

    getGeometries(geometryIndex: number, buildIfEmpty: boolean = true): GeometryData {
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
