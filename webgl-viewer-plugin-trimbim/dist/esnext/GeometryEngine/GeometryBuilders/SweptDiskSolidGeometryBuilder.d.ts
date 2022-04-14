import { GeometryBuilder, GeometryData, GeometryDataPrototype } from "./GeometryBuilder";
import { Frustum, Ray } from "three";
import { HitPoint } from "../HitPoint";
import { TrimbimGeometryType } from "../../common";
import { GeometryType } from "@technology/webgl-viewer/dist/esnext/common";
import { SweptDiskSolidContainer } from "../../TrimBim_generated";
export declare class SweptDiskSolidGeometryBuilder extends GeometryBuilder {
    readonly geometryType = TrimbimGeometryType.SweptDiskSolid;
    readonly snapGeometryType = GeometryType.MESH;
    private sds;
    private directrix;
    private arc;
    private polyline;
    private positionPointer;
    private indexPointer;
    private getCrossSectionsPointCount;
    getGeometries(geometryIndex: number, buildIfEmpty?: boolean): GeometryData[];
    createGeometryPrototypes(): void;
    private createDirectrixPrototypes;
    private calculateSegmentSize;
    createGeometryPrototype(sds: SweptDiskSolidContainer): GeometryDataPrototype[];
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
    pickFace(geometryIndex: number, ray: Ray): HitPoint[];
    pick: (geometryIndex: number, ray: Ray) => HitPoint[];
    pickLine: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
    pickPoint: (geometryIndex: number, ray: Ray, frustum: Frustum) => HitPoint[];
}
