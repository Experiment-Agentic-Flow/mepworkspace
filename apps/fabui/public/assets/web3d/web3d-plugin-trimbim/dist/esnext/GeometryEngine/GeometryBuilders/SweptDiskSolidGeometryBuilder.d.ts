import { GeometryData, GeometryDataPrototype, LineLODGeometryBuilder, LineLODType } from "./GeometryBuilder.js";
import { LineSegmentPickCallback } from "../pick-utils.js";
import { Frustum, Ray, Vector3 } from "three";
import { HitPoint } from "../worker-interfaces.js";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { GeometryType } from "@technology/web3d/dist/esnext/common.js";
import { Arc3f, Directrix, GraphicsContainer, SweptDiskSolidContainer } from "../../TrimBim_generated/index.js";
import { LineGeometryBuilder } from "./LineGeometryBuilder.js";
export declare class SweptDiskSolidGeometryBuilder extends LineGeometryBuilder implements LineLODGeometryBuilder {
    readonly geometryType = TrimbimGeometryType.SweptDiskSolid;
    readonly snapGeometryType = GeometryType.LINE;
    readonly lineLODType = LineLODType.BuilderGenerated;
    private sds;
    private directrix;
    private arc;
    private polyline;
    private positionPointer;
    private indexPointer;
    private getCrossSectionsPointCount;
    getGeometries(geometryIndex: number, buildIfEmpty: boolean): GeometryData | GeometryData[];
    getLineLODGeometry(geometryIndex: number, buildIfEmpty: boolean): GeometryData;
    private pointer;
    private buildLineLOD;
    private buildSegmentLineLOD;
    private createLineLODPrototype;
    private calculateSegmentPositionLength;
    createGeometryPrototypes(): void;
    private createDirectrixPrototypes;
    private calculateSegmentSize;
    protected createGeometryPrototype(sds: SweptDiskSolidContainer): GeometryDataPrototype[];
    build(sds: SweptDiskSolidContainer, buffers: GeometryData[]): void;
    private copyLastCrossSection;
    private buildDirectrixSegment;
    private buildPolyLine;
    /**
     * Builds triangles for the first cross section in a directrix segment. Depending on its
     * position in the directrix, it can connect it to previous segment, or close off both itself
     * and the end of the previous segment by building their cylinder bases.
     */
    private connectFirstCrossSection;
    private buildStartCrossSection;
    private buildMidCrossSection;
    private buildEndCrossSection;
    private arcCrossSections;
    private buildArc;
    private lineStart;
    private lineEnd;
    private lineQuaternion;
    private buildLineSegment;
    private crossSectionPoints;
    private tmp;
    private buildCrossSection;
    private updateCrossSectionsPoints;
    /**
     * Builds the triangles for the inside of a cross section (the base of the cylinder)
     */
    private buildCrossSectionIndices;
    /**
     * Builds the triangles connecting one cross section with another (the mantle of the cylinder).
     */
    private connectCrossSections;
    private getVertex;
    private getMatchCrossSectionPoint;
    pickFace(geometryIndex: number, ray: Ray): HitPoint[];
    pick: (geometryIndex: number, ray: Ray) => HitPoint[];
    pickLine: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    pickLineWithCallback: (geometryIndex: number, ray: Ray, callback: LineSegmentPickCallback) => void;
    pickPoint: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
}
export declare const pickCylinderSegment: (start: Vector3, end: Vector3, ray: Ray, callback: LineSegmentPickCallback, radius: number) => void;
export declare function pickOnCylinderSegment(lines: GraphicsContainer | Directrix, ray: Ray, callback: LineSegmentPickCallback, radius: number): void;
export declare function pickOnCylinderArc(directrix: Directrix | GraphicsContainer, ray: Ray, getArcSectionsCount: (arc: Arc3f) => number, callback: LineSegmentPickCallback, radius: number): void;
export declare function pickOnCylinderPolyline(directrix: Directrix, ray: Ray, callback: LineSegmentPickCallback, radius?: number): void;
