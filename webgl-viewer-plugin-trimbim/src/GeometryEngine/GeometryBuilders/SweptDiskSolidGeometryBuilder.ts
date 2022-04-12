import {GeometryBuilder, GeometryData, GeometryDataPrototype, normalLength} from "./GeometryBuilder";
import {
    forEachArc,
    forEachPolyline,
    forEachSegment,
    get3DArcSectionsCount,
    intersectCylinder,
    pickOnArc,
    pickOnSegment,
    pickOnPolyline, LineSegmentPickCallback
} from "../pick-utils";
import {Frustum, Quaternion, Ray, Vector3} from "three";
import {ObjectType} from "../../Model/ModelBuilderTypes";
import {HitPoint} from "../HitPoint";
import {TrimbimGeometryType} from "../../common";
import {createCrossSections} from "./LinePrimitiveBuilder";
import {GeometryType} from "@technology/webgl-viewer/dist/esnext/common";
import {MAX_16BIT_SIZE, Vector3Const} from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import {
    Arc3f,
    Directrix,
    Line3d,
    Line3f,
    Polyline3f,
    SegmentType,
    SweptDiskSolidContainer
} from "../../TrimBim_generated";

interface InterConnectionDetail {
    position: Vector3;
    type: SegmentType;
    isStartSegment?: boolean;
    isEndSegment?: boolean;
}

export class SweptDiskSolidGeometryBuilder extends GeometryBuilder {
    override readonly geometryType = TrimbimGeometryType.SweptDiskSolid;
    override readonly snapGeometryType = GeometryType.MESH;

    private sds = new SweptDiskSolidContainer();
    private directrix = new Directrix();
    private arc = new Arc3f();
    private polyline = new Polyline3f();

    private positionPointer: number;
    private indexPointer: number;

    private getCrossSectionsPointCount(radius: number, amplifier: number = 200): number {
        // Cross sections point depends on cross section radius
        const count = Math.round(radius * amplifier);
        return Math.min(Math.max(count, 5), 30);
    }

    getGeometries(geometryIndex: number, buildIfEmpty: boolean = true): GeometryData[] {
        const geometries = this.getCachedGeometryDatas(geometryIndex);
        if (buildIfEmpty && geometries.length && !geometries[0].positions) {
            this.build(this.geometry.sweptDiskSolids(geometryIndex, this.sds), geometries);
            this.calculateMemSizeAndCache(geometryIndex, geometries);
        }
        return geometries;
    }

    createGeometryPrototypes(): void {
        this.initGeometryCache(this.geometry.sweptDiskSolidsLength());
        for (let i = 0, l = this.geometry.sweptDiskSolidsLength(); i < l; i++) {
            this.geometry.sweptDiskSolids(i, this.sds);
            this.setGeometryPrototype(i, this.createGeometryPrototype(this.sds));
        }
    }

    private createDirectrixPrototypes(
        sds: SweptDiskSolidContainer,
        i: number,
        prototypes: GeometryDataPrototype[],
    ): void {
        const radius = sds.radius(i);
        const directrix = sds.directrices(i, this.directrix);
        const crossSectionPointCount = this.getCrossSectionsPointCount(radius);

        let curr: GeometryDataPrototype | undefined = prototypes[prototypes.length - 1];

        for (let j = 0; j < directrix.indexesLength(); j++) {
            const segmentSize = this.calculateSegmentSize(directrix, j, crossSectionPointCount);
            const firstComponent = !curr;   // Whether this is the very first directrix component for this instance

            // If this directrix does not fit in current geometry object, create a new object and make it the current one:
            if (firstComponent || !fitsIn16BitBuffer(curr.positionsLength / 3, segmentSize.verticesLength, crossSectionPointCount)) {

                curr = {
                    objectType: ObjectType.MESH,
                    indicesLength: 0,
                    positionsLength: 0,
                    normalsLength: 0,
                };
                prototypes.push(curr);

                // If a split has occurred within a directrix, the last cross section need to be copied to the new geometry buffer:
                if (!firstComponent && j !== 0) {
                    curr.positionsLength += crossSectionPointCount * 3;
                    curr.normalsLength += crossSectionPointCount * 3;
                    curr.indicesLength += (crossSectionPointCount - 2) * 3; // buildCrossSectionIndices() for previous section (isPreviousCrossSection = true)
                }

            }

            curr.positionsLength += segmentSize.verticesLength * 3;
            curr.normalsLength += segmentSize.verticesLength * 3;
            curr.indicesLength += segmentSize.indicesLength;
        }

    }

    private calculateSegmentSize = (() => {
        const size = { verticesLength: 0, indicesLength: 0};

        return (directrix: Directrix, i: number, crossSectionPointCount: number): {verticesLength: number, indicesLength: number} => {
            const type = directrix.types(i);
            const index = directrix.indexes(i);

            let segmentVertices = 0;
            let segmentIndices = 0;
            let crossSectionFaces = 0;
            let interconnections = 0;

            switch (type) {
                case SegmentType.LineSegment: {
                    segmentVertices = 2 * crossSectionPointCount;
                    segmentIndices = 6 * crossSectionPointCount;
                    crossSectionFaces = 2;
                } break;
                case SegmentType.PolyLine: {
                    const polyline = directrix.polyLines(index, this.polyline);
                    const lines = polyline.pointsLength() - 1;
                    segmentVertices = 2 * lines * crossSectionPointCount;
                    segmentIndices = 6 * lines * crossSectionPointCount;
                    crossSectionFaces = 2 * lines;
                } break;
                case SegmentType.Arc: {
                    const arc = directrix.arcs(index, this.arc);
                    const corners = get3DArcSectionsCount(arc);    // The number of corners in the discretisation of the arc
                    segmentVertices = crossSectionPointCount * corners;
                    segmentIndices = 6 * crossSectionPointCount * (corners - 1);
                    crossSectionFaces = 2;
                    interconnections = 2;   // Upper bound
                } break;
            }

            // Each cross section face is a regular n-gon, divided into n-2 triangles:
            const crossSectionIndices = crossSectionFaces * (crossSectionPointCount - 2) * 3;

            // Each interconnection consists of as many quads as points in the cross sections; each quad consists of two triangles:
            const interConnectionIndices = interconnections * crossSectionPointCount * 6;

            size.verticesLength = segmentVertices;
            size.indicesLength = segmentIndices + crossSectionIndices + interConnectionIndices;
            return size;
        }
    })();

    createGeometryPrototype(sds: SweptDiskSolidContainer): GeometryDataPrototype[] {
        const prototypes: GeometryDataPrototype[] = [];
        for (let i = 0, l = sds.directricesLength(); i < l; i++) {
            this.createDirectrixPrototypes(sds, i, prototypes);
        }
        return prototypes;
    }

    build(
        sds: SweptDiskSolidContainer,
        buffers: GeometryData[]
    ): void {
        let bufferIndex = 0;
        let prototypeVerticesLength = 0;   // Upper bound of the number of vertices, for buffer split.
        let curr: GeometryData;
        const interConnectionDetail = {} as InterConnectionDetail;

        for (let i = 0, l = sds.directricesLength(); i < l; i++) {
            const radius = sds.radius(i);
            const directrix = sds.directrices(i, this.directrix);
            const crossSectionPointCount = this.getCrossSectionsPointCount(radius);

            // Build directrix into current buffer:
            for (let j = 0; j < directrix.indexesLength(); j++) {
                const segmentSize = this.calculateSegmentSize(directrix, j, crossSectionPointCount);
                const firstComponent = !curr;   // Whether this is the very first directrix component for this instance

                // Segments within the directrix are interconnected:
                if (j === 0) interConnectionDetail.isStartSegment = true;
                if (j === directrix.indexesLength() - 1) interConnectionDetail.isEndSegment = true;

                if (firstComponent || !fitsIn16BitBuffer(prototypeVerticesLength, segmentSize.verticesLength, crossSectionPointCount)) {
                    curr = buffers[bufferIndex++];
                    curr.positions = new Float32Array(curr.positionsLength);
                    curr.normals = new Int16Array(curr.normalsLength);
                    curr.indices = new Uint16Array(curr.indicesLength);

                    // Resetting pointers:
                    const prevPositionPointer = this.positionPointer;
                    this.positionPointer = 0;
                    this.indexPointer = 0;
                    prototypeVerticesLength = 0;

                    // If a split has occurred within a directrix, the last cross section need to be copied to the new geometry buffer:
                    if (!firstComponent && j !== 0) {
                        const prevBuffer = buffers[bufferIndex - 2];
                        this.copyLastCrossSection(prevBuffer, curr, prevPositionPointer, crossSectionPointCount);
                        prototypeVerticesLength += crossSectionPointCount;
                    }
                }

                this.buildDirectrixSegment(directrix, j, curr, radius, crossSectionPointCount, interConnectionDetail);
                prototypeVerticesLength += segmentSize.verticesLength; // Update upper bound of the number of vertices
            }
        }
    }

    private copyLastCrossSection(
        src: GeometryData,
        dst: GeometryData,
        srcPositionPointer: number,     // Pointer to the end of the last cross section in src
        crossSectionPointCount: number
    ): void {
        for (let k=-crossSectionPointCount * 3; k<0; ++k) {
            dst.positions[this.positionPointer] = src.positions[srcPositionPointer + k];
            dst.normals[this.positionPointer] = src.normals[srcPositionPointer + k];
            this.positionPointer++;
        }
    }

    private buildDirectrixSegment(
        directrix: Directrix, segmentIndex: number, buffer: GeometryData, radius: number,
        crossSectionPointCount: number, interConnectionDetail: InterConnectionDetail
    ): void {
        const type = directrix.types(segmentIndex);
        const index = directrix.indexes(segmentIndex);
        switch (type) {
            case SegmentType.LineSegment:
                this.buildLineSegment(directrix.lineSegments(index), radius, buffer, crossSectionPointCount, interConnectionDetail);
                break;
            case SegmentType.PolyLine:
                this.buildPolyLine(directrix.polyLines(index), radius, buffer, crossSectionPointCount, interConnectionDetail);
                break;
            case SegmentType.Arc:
                this.buildArc(directrix.arcs(index), radius, buffer, crossSectionPointCount, interConnectionDetail);
                break;
        }

        interConnectionDetail.isStartSegment = false;
        interConnectionDetail.isEndSegment = false;
    }

    private buildPolyLine(polyline: Polyline3f, radius: number, buffer: GeometryData, crossSectionPointCount: number, interConnectionDetail: InterConnectionDetail): void {
        for (let j = 1, length = polyline.pointsLength(); j < length; j++) {
            this.lineStart.set(polyline.points(j - 1).x(), polyline.points(j - 1).y(), polyline.points(j - 1).z());
            this.lineEnd.set(polyline.points(j).x(), polyline.points(j).y(), polyline.points(j).z());
            this.tmp.copy(this.lineEnd).sub(this.lineStart).normalize();
            this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);

            this.buildCrossSection(this.lineStart, radius, this.lineQuaternion, buffer, crossSectionPointCount);
            //first line part
            j === 1 ? this.connectFirstCrossSection(buffer, crossSectionPointCount, interConnectionDetail, this.lineStart, SegmentType.PolyLine) : this.buildCrossSectionIndices(buffer, crossSectionPointCount);
            this.buildCrossSection(this.lineEnd, radius, this.lineQuaternion, buffer, crossSectionPointCount);
            if (j !== (length - 1) || interConnectionDetail.isEndSegment)
                this.buildCrossSectionIndices(buffer, crossSectionPointCount, true);
            else {
                interConnectionDetail.position = this.lineEnd;
                interConnectionDetail.type = SegmentType.PolyLine;
            }
            this.connectCrossSections(buffer, crossSectionPointCount);
        }
    }

    /**
     * Builds triangles for the first cross section in a directrix segment. Depending on its
     * position in the directrix, it can connect it to previous segment, or close off both itself
     * and the end of the previous segment by building their cylinder bases.
     */
    private connectFirstCrossSection(buffer: GeometryData, crossSectionPointCount: number, interConnectionDetail: InterConnectionDetail, firstCrossSectionPosition: Vector3, type: SegmentType): void {
        if (interConnectionDetail.isStartSegment) this.buildCrossSectionIndices(buffer, crossSectionPointCount);
        else if (!isMatchType(interConnectionDetail.type, type) || (!IsConnected(interConnectionDetail.position, firstCrossSectionPosition))) {
            this.buildCrossSectionIndices(buffer, crossSectionPointCount, true, true);
            this.buildCrossSectionIndices(buffer, crossSectionPointCount);
        }
        else {
            this.connectCrossSections(buffer, crossSectionPointCount);
        }
    }

    private buildStartCrossSection(point: Vector3, nextPoint: Vector3, radius: number, buffer: GeometryData, crossSectionPointCount: number): void {
        this.tmp.copy(nextPoint).sub(point).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(point, radius, this.lineQuaternion, buffer, crossSectionPointCount);
    }

    private buildMidCrossSection(prevPoint: Vector3, point: Vector3, nextPoint: Vector3, radius: number, buffer: GeometryData, crossSectionPointCount: number): void {
        this.tmp.copy(nextPoint).sub(prevPoint).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(point, radius, this.lineQuaternion, buffer, crossSectionPointCount);
        this.connectCrossSections(buffer, crossSectionPointCount);
    }

    private buildEndCrossSection(point: Vector3, nextPoint: Vector3, radius: number, buffer: GeometryData, crossSectionPointCount: number): void {
        this.tmp.copy(nextPoint).sub(point).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(nextPoint, radius, this.lineQuaternion, buffer, crossSectionPointCount);
    }

    private arcCrossSections: Vector3[] = [];
    private buildArc(arc: Arc3f, radius: number, buffer: GeometryData, crossSectionPointCount: number, interConnectionDetail: InterConnectionDetail): void {
        const arcCrossSectionCount = get3DArcSectionsCount(arc);
        this.arcCrossSections = createCrossSections(arc, arcCrossSectionCount);

        this.buildStartCrossSection(this.arcCrossSections[0], this.arcCrossSections[1], radius, buffer, crossSectionPointCount);
        this.connectFirstCrossSection(buffer, crossSectionPointCount, interConnectionDetail, this.arcCrossSections[0], SegmentType.Arc);
        for (let j = 0; j < arcCrossSectionCount - 2; j++) {
            this.buildMidCrossSection(this.arcCrossSections[j], this.arcCrossSections[j + 1], this.arcCrossSections[j + 2], radius, buffer, crossSectionPointCount);
        }
        this.buildEndCrossSection(this.arcCrossSections[arcCrossSectionCount - 2], this.arcCrossSections[arcCrossSectionCount - 1], radius, buffer, crossSectionPointCount);
        if (interConnectionDetail.isEndSegment)
            this.buildCrossSectionIndices(buffer, crossSectionPointCount, true);
        else {
            interConnectionDetail.position = this.arcCrossSections[arcCrossSectionCount - 1];
            interConnectionDetail.type = SegmentType.Arc;
        }
        this.connectCrossSections(buffer, crossSectionPointCount);
    }

    private lineStart = new Vector3();
    private lineEnd = new Vector3();
    private lineQuaternion = new Quaternion();
    private buildLineSegment(segment: Line3d | Line3f, radius: number, buffer: GeometryData, crossSectionPointCount: number, interConnectionDetail: InterConnectionDetail): void {
        const start = segment.start();
        const end = segment.end();
        this.lineStart.set(start.x(), start.y(), start.z());
        this.lineEnd.set(end.x(), end.y(), end.z());
        this.tmp.copy(this.lineEnd).sub(this.lineStart).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);

        this.buildCrossSection(this.lineStart, radius, this.lineQuaternion, buffer, crossSectionPointCount);
        this.connectFirstCrossSection(buffer, crossSectionPointCount, interConnectionDetail, this.lineStart, SegmentType.LineSegment);

        this.buildCrossSection(this.lineEnd, radius, this.lineQuaternion, buffer, crossSectionPointCount);
        if (interConnectionDetail.isEndSegment)
            this.buildCrossSectionIndices(buffer, crossSectionPointCount, true);
        else {
            interConnectionDetail.position = this.lineEnd;
            interConnectionDetail.type = SegmentType.LineSegment;
        }
        this.connectCrossSections(buffer, crossSectionPointCount);
    }

    private crossSectionPoints: Vector3[];
    private tmp = new Vector3();
    private buildCrossSection(position: Vector3, radius: number, quaternion: Quaternion, buffer: GeometryData, crossSectionPointCount: number): void {
        this.updateCrossSectionsPoints(crossSectionPointCount);

        for (let i = 0; i < crossSectionPointCount; i++) {
            this.tmp.copy(this.crossSectionPoints[i]).multiplyScalar(radius).applyQuaternion(quaternion).add(position);
            buffer.positions[this.positionPointer] = this.tmp.x;
            buffer.positions[this.positionPointer + 1] = this.tmp.y;
            buffer.positions[this.positionPointer + 2] = this.tmp.z;

            this.tmp.copy(this.crossSectionPoints[i]).applyQuaternion(quaternion);
            buffer.normals[this.positionPointer] = this.tmp.x * normalLength;
            buffer.normals[this.positionPointer + 1] = this.tmp.y * normalLength;
            buffer.normals[this.positionPointer + 2] = this.tmp.z * normalLength;

            this.positionPointer += 3;
        }
    }

    private updateCrossSectionsPoints(crossSectionPointCount: number): void {
        if (!this.crossSectionPoints || this.crossSectionPoints.length !== crossSectionPointCount) {
            this.crossSectionPoints = [];
            for (let i = 0; i < crossSectionPointCount; i++) {
                const a = 2 * Math.PI * i / crossSectionPointCount;
                this.crossSectionPoints.push(new Vector3(Math.sin(a), Math.cos(a), 0));
            }
        }
    }

    /**
     * Builds the triangles for the inside of a cross section (the base of the cylinder)
     */
    private buildCrossSectionIndices(buffer: GeometryData, crossSectionPointCount: number, invertFaces: boolean = false, isPreviousCrossSection: boolean = false): void {
        for (let i = 0; i < crossSectionPointCount - 2; i++) {
            buffer.indices[this.indexPointer++] = this.positionPointer / 3 - crossSectionPointCount * (isPreviousCrossSection ? 2 : 1);
            buffer.indices[this.indexPointer++] = this.positionPointer / 3 + i + (invertFaces ? 2 : 1) - crossSectionPointCount * (isPreviousCrossSection ? 2 : 1);
            buffer.indices[this.indexPointer++] = this.positionPointer / 3 + i + (invertFaces ? 1 : 2) - crossSectionPointCount * (isPreviousCrossSection ? 2 : 1);
        }
    }

    /**
     * Builds the triangles connecting one cross section with another (the mantle of the cylinder).
     */
    private connectCrossSections(buffer: GeometryData, crossSectionPointCount: number): void {
        const vertexPointer1 = this.positionPointer / 3 - crossSectionPointCount;
        const vertexPointer2 = vertexPointer1 - crossSectionPointCount;
        for (let i = 0; i < crossSectionPointCount; i++) {
            const nexti = (i + 1) % crossSectionPointCount;

            buffer.indices[this.indexPointer++] = vertexPointer1 + i;
            buffer.indices[this.indexPointer++] = vertexPointer1 + nexti;
            buffer.indices[this.indexPointer++] = vertexPointer2 + i;

            buffer.indices[this.indexPointer++] = vertexPointer2 + i;
            buffer.indices[this.indexPointer++] = vertexPointer1 + nexti;
            buffer.indices[this.indexPointer++] = vertexPointer2 + nexti;
        }
    }

    pickFace(geometryIndex: number, ray: Ray): HitPoint[] {
        return;
    }

    pick = (() => {
        const hits: HitPoint[] = [];
        const sds = new SweptDiskSolidContainer();
        const directrix = new Directrix();

        return (geometryIndex: number, ray: Ray): HitPoint[] => {
            hits.length = 0;
            this.geometry.sweptDiskSolids(geometryIndex, sds);

            for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                sds.directrices(i, directrix);
                const radius = sds.radius(i);

                forEachSegment(directrix, (start: Vector3, end: Vector3) => {
                    hits.push(...intersectCylinder(start, end, ray, radius));
                });

                forEachArc(directrix, (arcStart: Vector3, arcMids: Vector3[], arcEnd: Vector3) => {
                    hits.push(...intersectCylinder(arcStart, arcMids[0], ray, radius));
                    arcMids.forEach((mid, index) => {
                        if (index > 0) hits.push(...intersectCylinder(arcMids[index - 1], mid, ray, radius));
                    });
                    hits.push(...intersectCylinder(arcMids[arcMids.length - 1], arcEnd, ray, radius));
                }, get3DArcSectionsCount);

                forEachPolyline(directrix, (polyPoint: Vector3, nextPolyPoint: Vector3) => {
                    hits.push(...intersectCylinder(polyPoint, nextPolyPoint, ray, radius));
                });
            }

            return hits;
        };
    })();

    pickLine = (() => {
        const hits: HitPoint[] = [];
        const sds = new SweptDiskSolidContainer();
        const directrix = new Directrix();

        return (geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] => {
            hits.length = 0;
            this.geometry.sweptDiskSolids(geometryIndex, sds);

            const callback = ((pointOnRay: Vector3, pointOnSegment: Vector3, start: Vector3, end: Vector3) => {
                if (!frustum.containsPoint(pointOnSegment)) return;

                hits.push({
                    point: pointOnSegment.clone(),
                    snapLineStart: start.clone(),
                    snapLineEnd: end.clone()
                });
            }) as LineSegmentPickCallback;

            for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                sds.directrices(i, directrix);
                pickOnSegment(directrix, ray, callback);
                pickOnArc(directrix, ray, get3DArcSectionsCount, callback);
                pickOnPolyline(directrix, ray, callback);
            }

            return hits;
        };
    })();

    pickPoint = (() => {
        const hits: HitPoint[] = [];
        const sds = new SweptDiskSolidContainer();
        const directrix = new Directrix();

        return (geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] => {
            hits.length = 0;
            this.geometry.sweptDiskSolids(geometryIndex, sds);

            for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                sds.directrices(i, directrix);

                forEachSegment(directrix, (start: Vector3, end: Vector3) => {
                    hits.push({ point: start.clone() } as HitPoint);
                    hits.push({ point: end.clone() } as HitPoint);
                });

                forEachArc(directrix, (arcStart: Vector3, arcMids: Vector3[], arcEnd: Vector3) => {
                    hits.push({ point: arcStart.clone() } as HitPoint);
                    hits.push({ point: arcEnd.clone() } as HitPoint);
                }, get3DArcSectionsCount);

                forEachPolyline(directrix, (polyPoint: Vector3, nextPolyPoint: Vector3) => {
                    hits.push({ point: polyPoint.clone() } as HitPoint);
                    hits.push({ point: nextPolyPoint.clone() } as HitPoint);
                });
            }

            return hits.filter(h => frustum.containsPoint(h.point));
        };
    })();
}

const IsConnected = (section1: Vector3, section2: Vector3) => {
    return section1.distanceToSquared(section2) < 0.0001 * 0.0001;
};

const isMatchType = (crossSectionType: SegmentType, nextCrossSectionType: SegmentType) =>
    crossSectionType === SegmentType.Arc || nextCrossSectionType === SegmentType.Arc;

/**
 * Calculates whether the given number of new vertices fit in a 16-bit GeometryData object.
 * Room is left for an additional SweptDiskSolid cross section, required for connections between
 * geometry splits.
 */
const fitsIn16BitBuffer = (verticesLength: number, newVertices: number, crossSectionPointCount: number): boolean =>
    verticesLength + newVertices + crossSectionPointCount <= MAX_16BIT_SIZE;
