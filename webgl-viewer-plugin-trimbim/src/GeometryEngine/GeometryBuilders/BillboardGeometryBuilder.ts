import { GeometryBuilder, Geometry, ObjectGeometryContainer } from "./GeometryBuilder";
import { HitPoint } from "../HitPoint";
import { Trimble } from "../../TrimBim_generated";
import { ObjectType } from "../../Model/ModelBuilderTypes";
import { TrimbimGeometryType, TextStyle } from "../../interfaces";
import { Frustum, Ray, Vector3Const } from "../ThreeMath";
import Fbs = Trimble.Technology.TrimBim.Fbs;

abstract class BillboardGeometryBuilder extends GeometryBuilder{
    abstract readonly geometryType: TrimbimGeometryType;
    producedType: ObjectType.POINT | ObjectType.ATTENUATED_POINT;

    abstract build(
        point: Fbs.TexturedBillboard | Fbs.BillboardText,
        bufferGeometry: Geometry
    ): Geometry;

    abstract calculateBufferSizes(mesh: any): Geometry;

    abstract getGeometryContainer(geometryIndex: number, buildIfEmpty: boolean): ObjectGeometryContainer;

    prepareModelTypes(): void {
    }

    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return this.pickPoint(geometryIndex, ray, frustum);
    }

    pickSurface(geometryIndex: number, ray: Ray): HitPoint[] {
        return undefined;
    }

    pickEdge(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return undefined;
    }

    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return frustum.containsPoint(Vector3Const.zero) ? [{point: Vector3Const.zero.clone()}] : undefined;
    }
}


export class TexturedBillboardGeometryBuilder extends BillboardGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.TexturedBillboard;

    build(
        point: Fbs.TexturedBillboard,
        bufferGeometry: Geometry
    ): Geometry {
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

    calculateBufferSizes(mesh: any): Geometry {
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

    getGeometryContainer(geometryIndex: number, buildIfEmpty: boolean = true): ObjectGeometryContainer {
        const billboard = this.geometry.texturedBillboards(geometryIndex);
        const producedType = billboard.IsInWorldUnits() ? ObjectType.ATTENUATED_POINT : ObjectType.POINT;

        const geometry = this.calculateBufferSizes(billboard);
        if (buildIfEmpty)
            this.build(billboard, geometry);

        return { geometry: geometry, producedType };
    }

}

export class BillboardTextGeometryBuilder extends BillboardGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.BillboardText;

    build(point: Fbs.BillboardText, bufferGeometry: Geometry): Geometry {
        bufferGeometry.vertices = new Float32Array(bufferGeometry.verticesLength);
        bufferGeometry.uvs = new Float32Array(bufferGeometry.uvsLength);

        bufferGeometry.uvs[0] = 0;
        bufferGeometry.uvs[1] = 0;
        bufferGeometry.uvs[2] = 1;
        bufferGeometry.uvs[3] = 1;

        return bufferGeometry;
    }

    calculateBufferSizes(mesh: any): Geometry {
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

    getGeometryContainer = (() => {
        const trbTextStyle = new Fbs.TextStyle();

        return (geometryIndex: number, buildIfEmpty: boolean = true): ObjectGeometryContainer => {
            const billboardText = this.geometry.billboardTexts(geometryIndex);
            const producedType = ObjectType.POINT;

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
            } as TextStyle;

            if (buildIfEmpty)
                this.build(billboardText, geometry);

            return { geometry: geometry, producedType };
        }
    })();

}
