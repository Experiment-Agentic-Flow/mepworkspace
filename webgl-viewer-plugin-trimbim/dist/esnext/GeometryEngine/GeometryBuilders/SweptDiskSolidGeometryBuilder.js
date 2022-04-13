import { GeometryBuilder, normalLength } from "./GeometryBuilder";
import { forEachArc, forEachPolyline, forEachSegment, get3DArcSectionsCount, intersectCylinder, pickOnArc, pickOnSegment, pickOnPolyline } from "../pick-utils";
import { Quaternion, Vector3 } from "three";
import { TrimbimGeometryType } from "../../common";
import { createCrossSections } from "./LinePrimitiveBuilder";
import { MAX_16BIT_SIZE, Vector3Const } from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import { Arc3f, Directrix, Polyline3f, SegmentType, SweptDiskSolidContainer } from "../../TrimBim_generated";
export class SweptDiskSolidGeometryBuilder extends GeometryBuilder {
    constructor() {
        super(...arguments);
        this.geometryType = TrimbimGeometryType.SweptDiskSolid;
        this.snapGeometryType = 0 /* MESH */;
        this.sds = new SweptDiskSolidContainer();
        this.directrix = new Directrix();
        this.arc = new Arc3f();
        this.polyline = new Polyline3f();
        this.calculateSegmentSize = (() => {
            const size = { verticesLength: 0, indicesLength: 0 };
            return (directrix, i, crossSectionPointCount) => {
                const type = directrix.types(i);
                const index = directrix.indexes(i);
                let segmentVertices = 0;
                let segmentIndices = 0;
                let crossSectionFaces = 0;
                let interconnections = 0;
                switch (type) {
                    case SegmentType.LineSegment:
                        {
                            segmentVertices = 2 * crossSectionPointCount;
                            segmentIndices = 6 * crossSectionPointCount;
                            crossSectionFaces = 2;
                        }
                        break;
                    case SegmentType.PolyLine:
                        {
                            const polyline = directrix.polyLines(index, this.polyline);
                            const lines = polyline.pointsLength() - 1;
                            segmentVertices = 2 * lines * crossSectionPointCount;
                            segmentIndices = 6 * lines * crossSectionPointCount;
                            crossSectionFaces = 2 * lines;
                        }
                        break;
                    case SegmentType.Arc:
                        {
                            const arc = directrix.arcs(index, this.arc);
                            const corners = get3DArcSectionsCount(arc); // The number of corners in the discretisation of the arc
                            segmentVertices = crossSectionPointCount * corners;
                            segmentIndices = 6 * crossSectionPointCount * (corners - 1);
                            crossSectionFaces = 2;
                            interconnections = 2; // Upper bound
                        }
                        break;
                }
                // Each cross section face is a regular n-gon, divided into n-2 triangles:
                const crossSectionIndices = crossSectionFaces * (crossSectionPointCount - 2) * 3;
                // Each interconnection consists of as many quads as points in the cross sections; each quad consists of two triangles:
                const interConnectionIndices = interconnections * crossSectionPointCount * 6;
                size.verticesLength = segmentVertices;
                size.indicesLength = segmentIndices + crossSectionIndices + interConnectionIndices;
                return size;
            };
        })();
        this.arcCrossSections = [];
        this.lineStart = new Vector3();
        this.lineEnd = new Vector3();
        this.lineQuaternion = new Quaternion();
        this.tmp = new Vector3();
        this.pick = (() => {
            const hits = [];
            const sds = new SweptDiskSolidContainer();
            const directrix = new Directrix();
            return (geometryIndex, ray) => {
                hits.length = 0;
                this.geometry.sweptDiskSolids(geometryIndex, sds);
                for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                    sds.directrices(i, directrix);
                    const radius = sds.radius(i);
                    forEachSegment(directrix, (start, end) => {
                        hits.push(...intersectCylinder(start, end, ray, radius));
                    });
                    forEachArc(directrix, (arcStart, arcMids, arcEnd) => {
                        hits.push(...intersectCylinder(arcStart, arcMids[0], ray, radius));
                        arcMids.forEach((mid, index) => {
                            if (index > 0)
                                hits.push(...intersectCylinder(arcMids[index - 1], mid, ray, radius));
                        });
                        hits.push(...intersectCylinder(arcMids[arcMids.length - 1], arcEnd, ray, radius));
                    }, get3DArcSectionsCount);
                    forEachPolyline(directrix, (polyPoint, nextPolyPoint) => {
                        hits.push(...intersectCylinder(polyPoint, nextPolyPoint, ray, radius));
                    });
                }
                return hits;
            };
        })();
        this.pickLine = (() => {
            const hits = [];
            const sds = new SweptDiskSolidContainer();
            const directrix = new Directrix();
            return (geometryIndex, ray, frustum) => {
                hits.length = 0;
                this.geometry.sweptDiskSolids(geometryIndex, sds);
                const callback = ((pointOnRay, pointOnSegment, start, end) => {
                    if (!frustum.containsPoint(pointOnSegment))
                        return;
                    hits.push({
                        point: pointOnSegment.clone(),
                        snapLineStart: start.clone(),
                        snapLineEnd: end.clone()
                    });
                });
                for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                    sds.directrices(i, directrix);
                    pickOnSegment(directrix, ray, callback);
                    pickOnArc(directrix, ray, get3DArcSectionsCount, callback);
                    pickOnPolyline(directrix, ray, callback);
                }
                return hits;
            };
        })();
        this.pickPoint = (() => {
            const hits = [];
            const sds = new SweptDiskSolidContainer();
            const directrix = new Directrix();
            return (geometryIndex, ray, frustum) => {
                hits.length = 0;
                this.geometry.sweptDiskSolids(geometryIndex, sds);
                for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                    sds.directrices(i, directrix);
                    forEachSegment(directrix, (start, end) => {
                        hits.push({ point: start.clone() });
                        hits.push({ point: end.clone() });
                    });
                    forEachArc(directrix, (arcStart, arcMids, arcEnd) => {
                        hits.push({ point: arcStart.clone() });
                        hits.push({ point: arcEnd.clone() });
                    }, get3DArcSectionsCount);
                    forEachPolyline(directrix, (polyPoint, nextPolyPoint) => {
                        hits.push({ point: polyPoint.clone() });
                        hits.push({ point: nextPolyPoint.clone() });
                    });
                }
                return hits.filter(h => frustum.containsPoint(h.point));
            };
        })();
    }
    getCrossSectionsPointCount(radius, amplifier = 200) {
        // Cross sections point depends on cross section radius
        const count = Math.round(radius * amplifier);
        return Math.min(Math.max(count, 5), 30);
    }
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometries = this.getCachedGeometryDatas(geometryIndex);
        if (buildIfEmpty && geometries.length && !geometries[0].positions) {
            this.build(this.geometry.sweptDiskSolids(geometryIndex, this.sds), geometries);
            this.calculateMemSizeAndCache(geometryIndex, geometries);
        }
        return geometries;
    }
    createGeometryPrototypes() {
        this.initGeometryCache(this.geometry.sweptDiskSolidsLength());
        for (let i = 0, l = this.geometry.sweptDiskSolidsLength(); i < l; i++) {
            this.geometry.sweptDiskSolids(i, this.sds);
            this.setGeometryPrototype(i, this.createGeometryPrototype(this.sds));
        }
    }
    createDirectrixPrototypes(sds, i, prototypes) {
        const radius = sds.radius(i);
        const directrix = sds.directrices(i, this.directrix);
        const crossSectionPointCount = this.getCrossSectionsPointCount(radius);
        let curr = prototypes[prototypes.length - 1];
        for (let j = 0; j < directrix.indexesLength(); j++) {
            const segmentSize = this.calculateSegmentSize(directrix, j, crossSectionPointCount);
            const firstComponent = !curr; // Whether this is the very first directrix component for this instance
            // If this directrix does not fit in current geometry object, create a new object and make it the current one:
            if (firstComponent || !fitsIn16BitBuffer(curr.positionsLength / 3, segmentSize.verticesLength, crossSectionPointCount)) {
                curr = {
                    objectType: 0 /* MESH */,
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
    createGeometryPrototype(sds) {
        const prototypes = [];
        for (let i = 0, l = sds.directricesLength(); i < l; i++) {
            this.createDirectrixPrototypes(sds, i, prototypes);
        }
        return prototypes;
    }
    build(sds, buffers) {
        let bufferIndex = 0;
        let prototypeVerticesLength = 0; // Upper bound of the number of vertices, for buffer split.
        let curr;
        const interConnectionDetail = {};
        for (let i = 0, l = sds.directricesLength(); i < l; i++) {
            const radius = sds.radius(i);
            const directrix = sds.directrices(i, this.directrix);
            const crossSectionPointCount = this.getCrossSectionsPointCount(radius);
            // Build directrix into current buffer:
            for (let j = 0; j < directrix.indexesLength(); j++) {
                const segmentSize = this.calculateSegmentSize(directrix, j, crossSectionPointCount);
                const firstComponent = !curr; // Whether this is the very first directrix component for this instance
                // Segments within the directrix are interconnected:
                if (j === 0)
                    interConnectionDetail.isStartSegment = true;
                if (j === directrix.indexesLength() - 1)
                    interConnectionDetail.isEndSegment = true;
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
    copyLastCrossSection(src, dst, srcPositionPointer, // Pointer to the end of the last cross section in src
    crossSectionPointCount) {
        for (let k = -crossSectionPointCount * 3; k < 0; ++k) {
            dst.positions[this.positionPointer] = src.positions[srcPositionPointer + k];
            dst.normals[this.positionPointer] = src.normals[srcPositionPointer + k];
            this.positionPointer++;
        }
    }
    buildDirectrixSegment(directrix, segmentIndex, buffer, radius, crossSectionPointCount, interConnectionDetail) {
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
    buildPolyLine(polyline, radius, buffer, crossSectionPointCount, interConnectionDetail) {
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
    connectFirstCrossSection(buffer, crossSectionPointCount, interConnectionDetail, firstCrossSectionPosition, type) {
        if (interConnectionDetail.isStartSegment)
            this.buildCrossSectionIndices(buffer, crossSectionPointCount);
        else if (!isMatchType(interConnectionDetail.type, type) || (!IsConnected(interConnectionDetail.position, firstCrossSectionPosition))) {
            this.buildCrossSectionIndices(buffer, crossSectionPointCount, true, true);
            this.buildCrossSectionIndices(buffer, crossSectionPointCount);
        }
        else {
            this.connectCrossSections(buffer, crossSectionPointCount);
        }
    }
    buildStartCrossSection(point, nextPoint, radius, buffer, crossSectionPointCount) {
        this.tmp.copy(nextPoint).sub(point).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(point, radius, this.lineQuaternion, buffer, crossSectionPointCount);
    }
    buildMidCrossSection(prevPoint, point, nextPoint, radius, buffer, crossSectionPointCount) {
        this.tmp.copy(nextPoint).sub(prevPoint).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(point, radius, this.lineQuaternion, buffer, crossSectionPointCount);
        this.connectCrossSections(buffer, crossSectionPointCount);
    }
    buildEndCrossSection(point, nextPoint, radius, buffer, crossSectionPointCount) {
        this.tmp.copy(nextPoint).sub(point).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(nextPoint, radius, this.lineQuaternion, buffer, crossSectionPointCount);
    }
    buildArc(arc, radius, buffer, crossSectionPointCount, interConnectionDetail) {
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
    buildLineSegment(segment, radius, buffer, crossSectionPointCount, interConnectionDetail) {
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
    buildCrossSection(position, radius, quaternion, buffer, crossSectionPointCount) {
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
    updateCrossSectionsPoints(crossSectionPointCount) {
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
    buildCrossSectionIndices(buffer, crossSectionPointCount, invertFaces = false, isPreviousCrossSection = false) {
        for (let i = 0; i < crossSectionPointCount - 2; i++) {
            buffer.indices[this.indexPointer++] = this.positionPointer / 3 - crossSectionPointCount * (isPreviousCrossSection ? 2 : 1);
            buffer.indices[this.indexPointer++] = this.positionPointer / 3 + i + (invertFaces ? 2 : 1) - crossSectionPointCount * (isPreviousCrossSection ? 2 : 1);
            buffer.indices[this.indexPointer++] = this.positionPointer / 3 + i + (invertFaces ? 1 : 2) - crossSectionPointCount * (isPreviousCrossSection ? 2 : 1);
        }
    }
    /**
     * Builds the triangles connecting one cross section with another (the mantle of the cylinder).
     */
    connectCrossSections(buffer, crossSectionPointCount) {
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
    pickFace(geometryIndex, ray) {
        return;
    }
}
const IsConnected = (section1, section2) => {
    return section1.distanceToSquared(section2) < 0.0001 * 0.0001;
};
const isMatchType = (crossSectionType, nextCrossSectionType) => crossSectionType === SegmentType.Arc || nextCrossSectionType === SegmentType.Arc;
/**
 * Calculates whether the given number of new vertices fit in a 16-bit GeometryData object.
 * Room is left for an additional SweptDiskSolid cross section, required for connections between
 * geometry splits.
 */
const fitsIn16BitBuffer = (verticesLength, newVertices, crossSectionPointCount) => verticesLength + newVertices + crossSectionPointCount <= MAX_16BIT_SIZE;
//# sourceMappingURL=SweptDiskSolidGeometryBuilder.js.map