import { GeometryBuilder } from "./GeometryBuilder";
import { Trimble } from "../../TrimBim_generated";
import { intersectCylinder, pickOnArc, pickOnPolyline, pickOnSegment, forEachSegment, forEachArc, forEachPolyline, get3DArcSectionsCount } from "../Pickers";
import { Quaternion, Vector3, Vector3Const } from "../ThreeMath";
var Fbs = Trimble.Technology.TrimBim.Fbs;
var Polyline3f = Trimble.Technology.TrimBim.Fbs.Polyline3f;
var Directrix = Trimble.Technology.TrimBim.Fbs.Directrix;
import { TrimbimGeometryType } from "../../interfaces";
export class SweptDiskSolidGeometryBuilder extends GeometryBuilder {
    constructor(geometry) {
        super(geometry);
        this.geometryType = TrimbimGeometryType.SweptDiskSolid;
        this.producedType = 0 /* MESH */;
        this.crossSectionPointCount = 5;
        this.polyline = new Polyline3f();
        this.directrix = new Directrix();
        this.polyPoint = new Vector3();
        this.nextPolyPoint = new Vector3();
        this.prevPolyPoint = new Vector3();
        this.arcCrossSections = [];
        this.arc = new Trimble.Technology.TrimBim.Fbs.Arc3f();
        this.lineStart = new Vector3();
        this.lineEnd = new Vector3();
        this.lineQuaternion = new Quaternion();
        this.tmp = new Vector3();
        this.pickSurface = (() => {
            const hits = [];
            const sds = new Fbs.SweptDiskSolidContainer();
            const directrix = new Fbs.Directrix();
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
        this.pickEdge = (() => {
            const hits = [];
            const sds = new Fbs.SweptDiskSolidContainer();
            const directrix = new Fbs.Directrix();
            return (geometryIndex, ray, frustum) => {
                hits.length = 0;
                this.geometry.sweptDiskSolids(geometryIndex, sds);
                for (let i = 0, l = sds.directricesLength(); i < l; i++) {
                    sds.directrices(i, directrix);
                    hits.push(...pickOnSegment(directrix, ray, Infinity));
                    hits.push(...pickOnArc(directrix, ray, Infinity, get3DArcSectionsCount));
                    hits.push(...pickOnPolyline(directrix, ray, Infinity));
                }
                return hits.filter(h => frustum.containsPoint(h.point));
            };
        })();
        this.pickPoint = (() => {
            const hits = [];
            const sds = new Fbs.SweptDiskSolidContainer();
            const directrix = new Fbs.Directrix();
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
        this.prepareModelTypes();
    }
    getCrossSectionsPointCount(radius, amplifier = 200) {
        // Cross sections point depends on cross section radius
        const count = Math.round(radius * amplifier);
        return Math.min(Math.max(count, 5), 30);
    }
    getGeometryContainer(geometryIndex, buildIfEmpty = true) {
        const geometry = this.buffers[geometryIndex];
        if (!geometry.vertices && buildIfEmpty) {
            const line = this.geometry.sweptDiskSolids(geometryIndex);
            this.buffers[geometryIndex] = this.build(line, geometry);
        }
        return { geometry: geometry, producedType: this.producedType };
    }
    prepareModelTypes() {
        for (let i = 0, l = this.geometry.sweptDiskSolidsLength(); i < l; i++) {
            const line = this.geometry.sweptDiskSolids(i);
            this.buffers.push(this.calculateBufferSizes(line));
        }
    }
    calculateBufferSizes(sds) {
        let linesCount = 0;
        let arcsCount = 0;
        let polylinesCount = 0;
        let lineCrossSectionPointCount = 0;
        let arcCrossSectionPointCount = 0;
        let polylineCrossSectionPointCount = 0;
        let arcStartEndCrossSectionPointCount = 0;
        for (let i = 0, l = sds.directricesLength(); i < l; i++) {
            const directrix = sds.directrices(i, this.directrix);
            const radius = sds.radius(i);
            this.crossSectionPointCount = this.getCrossSectionsPointCount(radius);
            linesCount += directrix.lineSegmentsLength();
            arcsCount += directrix.arcsLength();
            polylinesCount += directrix.polyLinesLength();
            arcStartEndCrossSectionPointCount += directrix.arcsLength() * this.crossSectionPointCount * 2;
            for (let j = 0; j < directrix.polyLinesLength(); j++) {
                polylineCrossSectionPointCount += this.crossSectionPointCount * directrix.polyLines(j, this.polyline).pointsLength();
            }
            for (let a = 0; a < directrix.arcsLength(); a++) {
                directrix.arcs(a, this.arc);
                arcCrossSectionPointCount += this.crossSectionPointCount * get3DArcSectionsCount(this.arc);
            }
            for (let b = 0; b < directrix.lineSegmentsLength(); b++) {
                lineCrossSectionPointCount += 2 * this.crossSectionPointCount;
            }
        }
        const totalGeometryCount = linesCount + arcsCount + polylinesCount;
        const verticesLength = (lineCrossSectionPointCount + arcCrossSectionPointCount + polylineCrossSectionPointCount) * 3;
        const indicesLength = (lineCrossSectionPointCount + (arcCrossSectionPointCount * 2 - arcStartEndCrossSectionPointCount) + polylineCrossSectionPointCount * 2) * 3
            + (lineCrossSectionPointCount + arcStartEndCrossSectionPointCount + polylineCrossSectionPointCount * 2 - totalGeometryCount * 4) * 3;
        return {
            indicesLength: indicesLength,
            verticesLength: verticesLength,
            normalsLength: verticesLength,
            uvsLength: 0,
            pointSizesLength: 0,
            indexPointer: 0,
            vertexPointer: 0,
            normalPointer: 0
        };
    }
    build(sds, buffer) {
        buffer.vertices = new Float32Array(buffer.verticesLength);
        buffer.normals = new Int16Array(buffer.normalsLength);
        if (buffer.verticesLength > 65535)
            buffer.indices = new Uint32Array(buffer.indicesLength);
        else
            buffer.indices = new Uint16Array(buffer.indicesLength);
        for (let i = 0, l = sds.directricesLength(); i < l; i++) {
            const radius = sds.radius(i);
            const directrix = sds.directrices(i, this.directrix);
            this.buildSegments(directrix, radius, buffer);
            this.buildArcs(directrix, radius, buffer);
            this.buildPolyLine(directrix, radius, buffer);
        }
        return buffer;
    }
    buildPolyLine(lines, radius, buffer) {
        this.crossSectionPointCount = this.getCrossSectionsPointCount(radius);
        const length = lines.polyLinesLength();
        for (let i = 0; i < length; i++) {
            const polyline = lines.polyLines(i, this.polyline);
            this.polyPoint.set(polyline.points(0).x(), polyline.points(0).y(), polyline.points(0).z());
            this.nextPolyPoint.set(polyline.points(1).x(), polyline.points(1).y(), polyline.points(1).z());
            this.buildStartCrossSection(this.polyPoint, this.nextPolyPoint, radius, buffer);
            for (let j = 1, innerLength = polyline.pointsLength() - 1; j < innerLength; j++) {
                this.polyPoint.set(polyline.points(j).x(), polyline.points(j).y(), polyline.points(j).z());
                this.prevPolyPoint.set(polyline.points(j - 1).x(), polyline.points(j - 1).y(), polyline.points(j - 1).z());
                this.nextPolyPoint.set(polyline.points(j + 1).x(), polyline.points(j + 1).y(), polyline.points(j + 1).z());
                this.buildMidCrossSection(this.prevPolyPoint, this.polyPoint, this.nextPolyPoint, radius, buffer);
            }
            this.buildEndCrossSection(this.polyPoint, this.nextPolyPoint, radius, buffer);
        }
    }
    buildStartCrossSection(point, nextPoint, radius, buffer) {
        this.tmp.copy(nextPoint).sub(point).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(point, radius, this.lineQuaternion, buffer);
        this.buildCrossSectionIndices(buffer);
    }
    buildMidCrossSection(prevPoint, point, nextPoint, radius, buffer) {
        this.tmp.copy(nextPoint).sub(prevPoint).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(point, radius, this.lineQuaternion, buffer);
        this.connectCrossSections(buffer);
    }
    buildEndCrossSection(point, nextPoint, radius, buffer) {
        this.tmp.copy(nextPoint).sub(point).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(nextPoint, radius, this.lineQuaternion, buffer);
        this.buildCrossSectionIndices(buffer, true);
        this.connectCrossSections(buffer);
    }
    buildArcs(lines, radius, buffer) {
        this.crossSectionPointCount = this.getCrossSectionsPointCount(radius);
        for (let i = 0, l = lines.arcsLength(); i < l; i++) {
            lines.arcs(i, this.arc);
            const arcCrossSectionCount = get3DArcSectionsCount(this.arc);
            this.arcCrossSections = createCrossSections(this.arc, arcCrossSectionCount);
            this.buildStartCrossSection(this.arcCrossSections[0], this.arcCrossSections[1], radius, buffer);
            for (let j = 0; j < arcCrossSectionCount - 2; j++) {
                this.buildMidCrossSection(this.arcCrossSections[j], this.arcCrossSections[j + 1], this.arcCrossSections[j + 2], radius, buffer);
            }
            this.buildEndCrossSection(this.arcCrossSections[arcCrossSectionCount - 2], this.arcCrossSections[arcCrossSectionCount - 1], radius, buffer);
        }
    }
    buildSegments(lines, radius, buffer) {
        this.crossSectionPointCount = this.getCrossSectionsPointCount(radius);
        const lineSegmentsLength = lines.lineSegmentsLength();
        for (let i = 0; i < lineSegmentsLength; i++) {
            const segment = lines.lineSegments(i);
            this.buildLine(segment, radius, buffer);
        }
    }
    buildLine(segment, radius, buffer) {
        this.crossSectionPointCount = this.getCrossSectionsPointCount(radius);
        const start = segment.start();
        const end = segment.end();
        this.lineStart.set(start.x(), start.y(), start.z());
        this.lineEnd.set(end.x(), end.y(), end.z());
        this.tmp.copy(this.lineEnd).sub(this.lineStart).normalize();
        this.lineQuaternion.setFromUnitVectors(Vector3Const.up, this.tmp);
        this.buildCrossSection(this.lineStart, radius, this.lineQuaternion, buffer);
        this.buildCrossSectionIndices(buffer);
        this.buildCrossSection(this.lineEnd, radius, this.lineQuaternion, buffer);
        this.buildCrossSectionIndices(buffer, true);
        this.connectCrossSections(buffer);
    }
    buildCrossSection(position, radius, quaternion, buffer) {
        if (!this.crossSectionPoints || this.crossSectionPoints.length !== this.crossSectionPointCount) {
            this.crossSectionPoints = [];
            for (let i = 0; i < this.crossSectionPointCount; i++) {
                const a = 2 * Math.PI * i / this.crossSectionPointCount;
                this.crossSectionPoints.push(new Vector3(Math.sin(a), Math.cos(a), 0));
            }
        }
        for (let i = 0; i < this.crossSectionPointCount; i++) {
            this.tmp.copy(this.crossSectionPoints[i]).multiplyScalar(radius).applyQuaternion(quaternion).add(position);
            buffer.vertices[buffer.vertexPointer] = this.tmp.x;
            buffer.vertices[buffer.vertexPointer + 1] = this.tmp.y;
            buffer.vertices[buffer.vertexPointer + 2] = this.tmp.z;
            buffer.vertexPointer += 3;
            this.tmp.copy(this.crossSectionPoints[i]).applyQuaternion(quaternion);
            buffer.normals[buffer.normalPointer] = this.tmp.x * 32767;
            buffer.normals[buffer.normalPointer + 1] = this.tmp.y * 32767;
            buffer.normals[buffer.normalPointer + 2] = this.tmp.z * 32767;
            buffer.normalPointer += 3;
        }
    }
    buildCrossSectionIndices(buffer, invertFaces = false) {
        for (let i = 0; i < this.crossSectionPointCount - 2; i++) {
            buffer.indices[buffer.indexPointer] = buffer.vertexPointer / 3 - this.crossSectionPointCount;
            buffer.indices[buffer.indexPointer + 1] = buffer.vertexPointer / 3 + i + (invertFaces ? 2 : 1) - this.crossSectionPointCount;
            buffer.indices[buffer.indexPointer + 2] = buffer.vertexPointer / 3 + i + (invertFaces ? 1 : 2) - this.crossSectionPointCount;
            buffer.indexPointer += 3;
        }
    }
    connectCrossSections(buffer) {
        const vertexPointer1 = buffer.vertexPointer / 3 - this.crossSectionPointCount;
        const vertexPointer2 = vertexPointer1 - this.crossSectionPointCount;
        for (let i = 0; i < this.crossSectionPointCount; i++) {
            const nexti = (i + 1) % this.crossSectionPointCount;
            buffer.indices[buffer.indexPointer] = vertexPointer1 + i;
            buffer.indices[buffer.indexPointer + 1] = vertexPointer1 + nexti;
            buffer.indices[buffer.indexPointer + 2] = vertexPointer2 + i;
            buffer.indexPointer += 3;
            buffer.indices[buffer.indexPointer] = vertexPointer2 + i;
            buffer.indices[buffer.indexPointer + 1] = vertexPointer1 + nexti;
            buffer.indices[buffer.indexPointer + 2] = vertexPointer2 + nexti;
            buffer.indexPointer += 3;
        }
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickSurface(geometryIndex, ray);
    }
}
export function createCrossSections(arc, arcCrossSectionCount) {
    const arcCenter = new Vector3();
    const arcAxis = new Vector3();
    const arcStart = new Vector3();
    const arcEnd = new Vector3();
    const arcMids = [];
    const arcCrossSections = [];
    arcCenter.set(arc.center().x(), arc.center().y(), arc.center().z());
    arcAxis.set(arc.axis().x(), arc.axis().y(), arc.axis().z());
    arcStart.set(arc.refDirection().x(), arc.refDirection().y(), arc.refDirection().z());
    for (let j = 0; j < arcCrossSectionCount - 2; j++) {
        arcMids[j] = new Vector3();
        arcMids[j].copy(arcStart);
        arcMids[j].applyAxisAngle(arcAxis, arc.angle() * (j + 1) / (arcCrossSectionCount - 1));
        arcMids[j].multiplyScalar(arc.radius());
        arcMids[j].add(arcCenter);
    }
    arcEnd.copy(arcStart);
    arcEnd.applyAxisAngle(arcAxis, arc.angle());
    arcEnd.multiplyScalar(arc.radius());
    arcEnd.add(arcCenter);
    arcStart.multiplyScalar(arc.radius());
    arcStart.add(arcCenter);
    arcCrossSections.push(arcStart);
    arcCrossSections.push(...arcMids);
    arcCrossSections.push(arcEnd);
    return arcCrossSections;
}
//# sourceMappingURL=SweptDiskSolidGeometryBuilder.js.map