import { normalLength } from "./GeometryBuilder.js";
import { forEachArc, forEachPolyline, forEachSegment, get3DArcSectionsCount, intersectCrossSection, intersectCylinder, pickOnArc, pickOnPolyline, pickOnSegment } from "../pick-utils.js";
import { Line3, Quaternion, Vector3 } from "three";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { createCrossSections } from "./LinePrimitiveBuilder.js";
import { MAX_16BIT_SIZE, Vector3Const } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { Arc3f, Directrix, Polyline3f, SegmentType, SweptDiskSolidContainer } from "../../TrimBim_generated/index.js";
import { LineGeometryBuilder } from "./LineGeometryBuilder.js";
export class SweptDiskSolidGeometryBuilder extends LineGeometryBuilder {
    geometryType = TrimbimGeometryType.SweptDiskSolid;
    snapGeometryType = 1 /* GeometryType.LINE */;
    lineLODType = 2 /* LineLODType.BuilderGenerated */;
    sds = new SweptDiskSolidContainer();
    directrix = new Directrix();
    arc = new Arc3f();
    polyline = new Polyline3f();
    positionPointer;
    indexPointer;
    getCrossSectionsPointCount(radius, amplifier = 200) {
        // Cross sections point depends on cross section radius
        const count = Math.round(radius * amplifier);
        return Math.min(Math.max(count, 6), 30);
    }
    getGeometries(geometryIndex, buildIfEmpty) {
        const geometries = this.getCachedGeometryDatas(geometryIndex);
        if (buildIfEmpty && geometries.length && !geometries[0].positions) {
            this.geometry.sweptDiskSolids(geometryIndex, this.sds);
            this.build(this.sds, geometries);
            this.calculateMemSizeAndCache(geometryIndex, geometries);
        }
        return geometries;
    }
    getLineLODGeometry(geometryIndex, buildIfEmpty) {
        const geometry = this.getCachedGeometryData(geometryIndex, 1 /* LODLevel.Line */);
        if (buildIfEmpty && !geometry.positions) {
            this.geometry.sweptDiskSolids(geometryIndex, this.sds);
            this.buildLineLOD(this.sds, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry, 1 /* LODLevel.Line */);
        }
        return geometry;
    }
    pointer = 0;
    buildLineLOD = (() => {
        return (sds, geometry) => {
            this.pointer = 0;
            geometry.positions = new Float32Array(geometry.positionsLength);
            for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                const directrix = sds.directrices(i, this.directrix);
                for (let j = 0; j < directrix.indexesLength(); j++) {
                    this.buildSegmentLineLOD(directrix, j, geometry);
                }
            }
            return geometry;
        };
    })();
    buildSegmentLineLOD(directrix, segmentIndex, geometry) {
        const type = directrix.types(segmentIndex);
        const index = directrix.indexes(segmentIndex);
        switch (type) {
            case SegmentType.LineSegment:
                const LineSegment = directrix.lineSegments(index);
                const start = LineSegment.start();
                const end = LineSegment.end();
                geometry.positions[this.pointer] = start.x();
                geometry.positions[this.pointer + 1] = start.y();
                geometry.positions[this.pointer + 2] = start.z();
                geometry.positions[this.pointer + 3] = end.x();
                geometry.positions[this.pointer + 4] = end.y();
                geometry.positions[this.pointer + 5] = end.z();
                this.pointer += 6;
                break;
            case SegmentType.PolyLine:
                const polyLineSegment = directrix.polyLines(index);
                for (let i = 1, length = polyLineSegment.pointsLength(); i < length; i++) {
                    geometry.positions[this.pointer] = polyLineSegment.points(i - 1).x();
                    geometry.positions[this.pointer + 1] = polyLineSegment.points(i - 1).y();
                    geometry.positions[this.pointer + 2] = polyLineSegment.points(i - 1).z();
                    geometry.positions[this.pointer + 3] = polyLineSegment.points(i).x();
                    geometry.positions[this.pointer + 4] = polyLineSegment.points(i).y();
                    geometry.positions[this.pointer + 5] = polyLineSegment.points(i).z();
                    this.pointer += 6;
                }
                break;
            case SegmentType.Arc:
                const arcSegment = directrix.arcs(index);
                const arcCrossSectionCount = get3DArcSectionsCount(arcSegment);
                this.arcCrossSections = createCrossSections(arcSegment, arcCrossSectionCount);
                for (let i = 1; i < arcCrossSectionCount; i++) {
                    geometry.positions[this.pointer] = this.arcCrossSections[i - 1].x;
                    geometry.positions[this.pointer + 1] = this.arcCrossSections[i - 1].y;
                    geometry.positions[this.pointer + 2] = this.arcCrossSections[i - 1].z;
                    geometry.positions[this.pointer + 3] = this.arcCrossSections[i].x;
                    geometry.positions[this.pointer + 4] = this.arcCrossSections[i].y;
                    geometry.positions[this.pointer + 5] = this.arcCrossSections[i].z;
                    this.pointer += 6;
                }
                break;
        }
    }
    createLineLODPrototype(sds) {
        const prototype = {
            objectType: 1 /* ObjectType.LINE */,
            lodLevel: 1 /* LODLevel.Line */,
            lodWidth: 0,
            positionsLength: 0
        };
        for (let i = 0, l = sds.directricesLength(); i < l; i++) {
            const directrix = sds.directrices(i, this.directrix);
            for (let j = 0; j < directrix.indexesLength(); j++) {
                this.calculateSegmentPositionLength(directrix, j, prototype);
            }
            prototype.lodWidth = Math.max(prototype.lodWidth, sds.radius(i));
        }
        return prototype;
    }
    calculateSegmentPositionLength(directrix, i, prototypes) {
        const type = directrix.types(i);
        const index = directrix.indexes(i);
        switch (type) {
            case SegmentType.LineSegment:
                prototypes.positionsLength += 6;
                break;
            case SegmentType.PolyLine:
                const polyline = directrix.polyLines(index, this.polyline);
                const lines = polyline.pointsLength() - 1;
                prototypes.positionsLength += (6 * lines);
                break;
            case SegmentType.Arc:
                const arc = directrix.arcs(index, this.arc);
                const arcSectionCount = get3DArcSectionsCount(arc);
                prototypes.positionsLength += 6 * (arcSectionCount - 1);
                break;
        }
    }
    createGeometryPrototypes() {
        for (let i = 0, l = this.geometry.sweptDiskSolidsLength(); i < l; i++) {
            this.geometry.sweptDiskSolids(i, this.sds);
            this.setGeometryPrototype(i, this.createGeometryPrototype(this.sds), 0 /* LODLevel.Full */);
            this.setGeometryPrototype(i, this.createLineLODPrototype(this.sds), 1 /* LODLevel.Line */);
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
                    objectType: 0 /* ObjectType.MESH */,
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
    calculateSegmentSize = (() => {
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
                        directrix.polyLines(index, this.polyline);
                        const lines = this.polyline.pointsLength() - 1;
                        segmentVertices = 2 * lines * crossSectionPointCount;
                        segmentIndices = 6 * lines * crossSectionPointCount;
                        crossSectionFaces = 2 * lines;
                    }
                    break;
                case SegmentType.Arc:
                    {
                        directrix.arcs(index, this.arc);
                        const corners = get3DArcSectionsCount(this.arc);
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
            this.connectCrossSections(buffer, crossSectionPointCount, true);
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
        this.connectCrossSections(buffer, crossSectionPointCount, true);
    }
    buildEndCrossSection(point, nextPoint, radius, buffer, crossSectionPointCount) {
        this.tmp.copy(nextPoint).sub(point).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(nextPoint, radius, this.lineQuaternion, buffer, crossSectionPointCount);
    }
    arcCrossSections = [];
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
        this.connectCrossSections(buffer, crossSectionPointCount, true);
    }
    lineStart = new Vector3();
    lineEnd = new Vector3();
    lineQuaternion = new Quaternion();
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
    crossSectionPoints;
    tmp = new Vector3();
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
    connectCrossSections(buffer, crossSectionPointCount, findMatching = false) {
        const vertexPointer = this.positionPointer / 3 - crossSectionPointCount;
        const vertexPointer1 = vertexPointer;
        let vertexPointer2 = vertexPointer - crossSectionPointCount;
        if (findMatching)
            vertexPointer2 = this.getMatchCrossSectionPoint(vertexPointer, buffer, crossSectionPointCount);
        for (let i = 0; i < crossSectionPointCount; i++) {
            const nexti = (i + 1) % crossSectionPointCount;
            const vertexPointerA = (vertexPointer2 + i) >= vertexPointer ? vertexPointer2 + i - crossSectionPointCount : (vertexPointer2 + i);
            const vertexPointerB = (vertexPointer2 + nexti) >= vertexPointer ? vertexPointer2 + nexti - crossSectionPointCount : (vertexPointer2 + nexti);
            const vertexPointerX = (vertexPointer1 + i) >= vertexPointer + crossSectionPointCount ? vertexPointer1 + i - crossSectionPointCount : vertexPointer1 + i;
            const vertexPointerY = (vertexPointer1 + nexti) >= vertexPointer + crossSectionPointCount ? vertexPointer1 + nexti - crossSectionPointCount : vertexPointer1 + nexti;
            buffer.indices[this.indexPointer++] = vertexPointerX;
            buffer.indices[this.indexPointer++] = vertexPointerY;
            buffer.indices[this.indexPointer++] = vertexPointerA;
            buffer.indices[this.indexPointer++] = vertexPointerA;
            buffer.indices[this.indexPointer++] = vertexPointerY;
            buffer.indices[this.indexPointer++] = vertexPointerB;
        }
    }
    getVertex = (() => {
        return (vertexPointer, buffer, out) => {
            return out.set(buffer.positions[vertexPointer * 3], buffer.positions[vertexPointer * 3 + 1], buffer.positions[vertexPointer * 3 + 2]);
        };
    })();
    getMatchCrossSectionPoint = (() => {
        const vec0 = new Vector3();
        const vec1 = new Vector3();
        const vec2 = new Vector3();
        const vec = new Vector3();
        const line = new Line3();
        let sumDistance;
        let shortestDistance;
        let matchPoint;
        return (vertexPointer, buffer, crossSectionPointCount) => {
            shortestDistance = Infinity;
            for (let pointer = 0; pointer < crossSectionPointCount; pointer++) {
                sumDistance = 0;
                for (let i = vertexPointer; i < vertexPointer + crossSectionPointCount; i++) {
                    this.getVertex(i, buffer, vec0);
                    const index = i - crossSectionPointCount + pointer;
                    this.getVertex(index >= vertexPointer ? index - crossSectionPointCount : index, buffer, vec1);
                    this.getVertex(index + 1 >= vertexPointer ? index + 1 - crossSectionPointCount : index + 1, buffer, vec2);
                    line.set(vec1, vec2);
                    line.closestPointToPoint(vec0, true, vec);
                    sumDistance += vec.distanceTo(vec0);
                }
                if (sumDistance < shortestDistance) {
                    shortestDistance = sumDistance;
                    matchPoint = vertexPointer - crossSectionPointCount + pointer + 1;
                }
            }
            return matchPoint;
        };
    })();
    pickFace(geometryIndex, ray) {
        return;
    }
    pick = (() => {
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
    pickLine = (() => {
        const hits = [];
        const sds = new SweptDiskSolidContainer();
        const directrix = new Directrix();
        return (geometryIndex, ray, frustum) => {
            hits.length = 0;
            const callback = ((pointOnRay, pointOnSegment, start, end, rayDistanceSq) => {
                hits.push({
                    point: pointOnSegment.clone(),
                    distanceSqToRay: rayDistanceSq,
                    snapLineStart: start.clone(),
                    snapLineEnd: end.clone()
                });
            });
            this.geometry.sweptDiskSolids(geometryIndex, sds);
            for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                sds.directrices(i, directrix);
                const radius = sds.radius(i);
                pickOnCylinderSegment(directrix, ray, callback, radius);
                pickOnCylinderArc(directrix, ray, get3DArcSectionsCount, callback, radius);
                pickOnCylinderPolyline(directrix, ray, callback, radius);
            }
            return hits;
        };
    })();
    pickLineWithCallback = (() => {
        const sds = new SweptDiskSolidContainer();
        const directrix = new Directrix();
        return (geometryIndex, ray, callback) => {
            this.geometry.sweptDiskSolids(geometryIndex, sds);
            for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                sds.directrices(i, directrix);
                pickOnSegment(directrix, ray, callback);
                pickOnArc(directrix, ray, get3DArcSectionsCount, callback);
                pickOnPolyline(directrix, ray, callback);
            }
        };
    })();
    pickPoint = (() => {
        const hits = [];
        const sds = new SweptDiskSolidContainer();
        const directrix = new Directrix();
        return (geometryIndex, ray, frustum) => {
            hits.length = 0;
            this.geometry.sweptDiskSolids(geometryIndex, sds);
            for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                sds.directrices(i, directrix);
                const radius = sds.radius(i);
                const crossSectionPointCount = this.getCrossSectionsPointCount(radius);
                this.updateCrossSectionsPoints(crossSectionPointCount);
                forEachSegment(directrix, (start, end) => {
                    this.tmp.copy(start).sub(end).normalize();
                    this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
                    hits.push(intersectCrossSection(start, this.lineQuaternion, ray, radius));
                    hits.push(intersectCrossSection(end, this.lineQuaternion, ray, radius));
                });
                forEachArc(directrix, (arcStart, arcMids, arcEnd) => {
                    this.tmp.copy(arcStart).sub(arcMids[0]).normalize();
                    this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
                    hits.push(intersectCrossSection(arcStart, this.lineQuaternion, ray, radius));
                    this.tmp.copy(arcMids[arcMids.length - 1]).sub(arcEnd).normalize();
                    this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
                    hits.push(intersectCrossSection(arcEnd, this.lineQuaternion, ray, radius));
                }, get3DArcSectionsCount);
                forEachPolyline(directrix, (polyPoint, nextPolyPoint) => {
                    this.tmp.copy(polyPoint).sub(nextPolyPoint).normalize();
                    this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
                    hits.push(intersectCrossSection(polyPoint, this.lineQuaternion, ray, radius));
                    hits.push(intersectCrossSection(nextPolyPoint, this.lineQuaternion, ray, radius));
                });
            }
            return hits.filter(h => h !== undefined);
        };
    })();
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
export const pickCylinderSegment = (() => {
    const pointOnSegment = new Vector3();
    return (start, end, ray, callback, radius) => {
        intersectCylinder(start, end, ray, radius).forEach(hit => {
            if (hit.point) {
                ray.distanceSqToSegment(start, end, undefined, pointOnSegment);
                callback(undefined, pointOnSegment, start, end, undefined);
            }
        });
    };
})();
export function pickOnCylinderSegment(lines, ray, callback, radius) {
    forEachSegment(lines, (start, end) => {
        pickCylinderSegment(start, end, ray, callback, radius);
    });
}
export function pickOnCylinderArc(directrix, ray, getArcSectionsCount, callback, radius) {
    forEachArc(directrix, (arcStart, arcMids, arcEnd) => {
        pickCylinderSegment(arcStart, arcMids[0], ray, callback, radius);
        arcMids.forEach((mid, index) => {
            if (index > 0)
                pickCylinderSegment(arcMids[index - 1], mid, ray, callback, radius);
        });
        pickCylinderSegment(arcMids[arcMids.length - 1], arcEnd, ray, callback, radius);
    }, getArcSectionsCount);
}
export function pickOnCylinderPolyline(directrix, ray, callback, radius) {
    forEachPolyline(directrix, (start, end) => {
        pickCylinderSegment(start, end, ray, callback, radius);
    });
}
//# sourceMappingURL=SweptDiskSolidGeometryBuilder.js.map