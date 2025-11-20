import { normalLength } from "./GeometryBuilder.js";
import { Line3, Plane, Triangle, Vector3 } from "three";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { MAX_16BIT_SIZE, calculateNormalFromPositions } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { BRep, BRepWithNormal, BRepWithUV, InnerWire, OuterWire, PositionNormal, PositionUV, Vec3f } from "../../TrimBim_generated/index.js";
import { TrimbimUtils } from "../TrimbimUtils.js";
import { CenterPickableGeometryBuilder } from "./CenterPickableGeometryBuilder.js";
import { earcut } from "@technology/web3d/dist/esnext/Helpers/earcut.js";
var polyType;
(function (polyType) {
    polyType[polyType["triangle"] = 3] = "triangle";
    polyType[polyType["rectangle"] = 4] = "rectangle";
})(polyType || (polyType = {}));
class AbstractBRepGeometryBuilder extends CenterPickableGeometryBuilder {
    snapGeometryType = 0 /* GeometryType.MESH */;
    lineLODType = 1 /* LineLODType.BoundingBoxGenerated */;
    maxVertexLength = MAX_16BIT_SIZE;
    v0 = new Vector3();
    v1 = new Vector3();
    v2 = new Vector3();
    n1 = new Vector3();
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometry = this.getCachedGeometry(geometryIndex);
        if ((Array.isArray(geometry) && !geometry[0].positions || !geometry.positions) && buildIfEmpty) {
            const brep = this.getBRep(geometryIndex);
            this.build(brep, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }
    createGeometryPrototype = (() => {
        const innerWire = new InnerWire();
        const outerWire = new OuterWire();
        let innerVertex_length = 0;
        let outerVertex_length = 0;
        let triangleCount = 0;
        let bufferGeometries;
        const addGeometry = () => {
            const bufferGeometry = {
                objectType: 0 /* ObjectType.MESH */,
                indicesLength: triangleCount * 3,
                positionsLength: (innerVertex_length + outerVertex_length) * 3,
                normalsLength: (innerVertex_length + outerVertex_length) * 3
            };
            if (this.geometryType === TrimbimGeometryType.BRepWithUV) {
                bufferGeometry.uvsLength = (innerVertex_length + outerVertex_length) * 2;
            }
            if (!bufferGeometries)
                bufferGeometries = bufferGeometry;
            else if (Array.isArray(bufferGeometries))
                bufferGeometries.push(bufferGeometry);
            else
                bufferGeometries = [bufferGeometries, bufferGeometry];
            triangleCount = 0;
            innerVertex_length = 0;
            outerVertex_length = 0;
        };
        return (brep) => {
            if (brep.outerWiresLength() === 0)
                return { objectType: 0 /* ObjectType.MESH */ };
            innerVertex_length = 0;
            outerVertex_length = 0;
            triangleCount = 0;
            bufferGeometries = undefined;
            for (let outerWireIndex = 0, outerLength = brep.outerWiresLength(); outerWireIndex < outerLength; outerWireIndex++) {
                brep.outerWires(outerWireIndex, outerWire);
                const vertexIndicesLength = outerWire.vertexIndicesLength();
                outerVertex_length += vertexIndicesLength;
                let innerWireFound = false;
                for (let innerWireIndex = 0; innerWireIndex < brep.innerWiresLength(); innerWireIndex++) {
                    brep.innerWires(innerWireIndex, innerWire);
                    if (innerWire.outerWire() === outerWireIndex) {
                        innerVertex_length += innerWire.vertexIndicesLength();
                        triangleCount += innerWire.vertexIndicesLength();
                        if (innerWireFound)
                            triangleCount += 2;
                        innerWireFound = true;
                    }
                }
                if (innerWireFound) {
                    triangleCount += outerWire.vertexIndicesLength();
                }
                else {
                    if (outerWire.vertexIndicesLength() > 2)
                        triangleCount += outerWire.vertexIndicesLength() - 2;
                }
                // Split brep into multiple geometries if umber of vertices exceeds 16 bit index
                // TODO: we are splitting only between outer wires. if number vertices of inner wires, belonging to single outer wire exceeds limit - BOOM!!! :(
                if (innerVertex_length + outerVertex_length + vertexIndicesLength > this.maxVertexLength)
                    addGeometry();
            }
            if (triangleCount > 0 || innerVertex_length > 0 || outerVertex_length > 0)
                addGeometry();
            const bg = bufferGeometries;
            bufferGeometries = undefined;
            return bg;
        };
    })();
    getVertexDataSize(geometryType) {
        if (geometryType === TrimbimGeometryType.BRepWithUV) {
            return 5;
        }
        else if (geometryType === TrimbimGeometryType.BRepWithNormals) {
            return 6;
        }
        else {
            return 3;
        }
    }
    getBrepData(brep, vertexDataSize) {
        const brepOffset = brep.bb.__offset(brep.bb_pos, 8);
        return new Float32Array(brep.bb.bytes().buffer, brep.bb.__vector(brep.bb_pos + brepOffset), brep.verticesLength() * vertexDataSize);
    }
    build = (() => {
        const outerWire = new OuterWire();
        let bufferIndex = 0;
        let bufferGeometry;
        const outerWireNormals = [];
        let wiresForVertices;
        let averagedNormals;
        const counters = {
            vertex_count: 0,
            index_count: 0,
            vertex_length: 0,
            uv_length: 0,
            normal_length: 0,
            normal_count: 0
        };
        const nextBuffer = (bufferGeometries) => {
            bufferGeometry = Array.isArray(bufferGeometries) ? bufferGeometries[bufferIndex] : bufferGeometries;
            bufferGeometry.indices = new Uint16Array(bufferGeometry.indicesLength);
            bufferGeometry.positions = new Float32Array(bufferGeometry.positionsLength);
            bufferGeometry.normals = new Int16Array(bufferGeometry.normalsLength);
            bufferGeometry.uvs = new Float32Array(bufferGeometry.uvsLength);
            counters.vertex_count = 0;
            counters.index_count = 0;
            counters.vertex_length = 0;
            counters.uv_length = 0;
            counters.normal_length = 0;
            counters.normal_count = 0;
            bufferIndex++;
        };
        return (brep, bufferGeometries) => {
            bufferIndex = 0;
            bufferGeometry = undefined;
            nextBuffer(bufferGeometries);
            outerWireNormals.length = 0;
            if (brep instanceof BRep || brep instanceof BRepWithUV) {
                this.getOuterWireNormals(brep, outerWireNormals);
                wiresForVertices = this.getWiresForVertices(brep);
            }
            const data = this.getBrepData(brep, this.getVertexDataSize(this.geometryType));
            const holes = this.buildHoles(brep, outerWireNormals, wiresForVertices);
            for (let i = 0, length = brep.outerWiresLength(); i < length; i++) {
                brep.outerWires(i, outerWire);
                const vertexIndices = outerWire.vertexIndicesArray();
                if (brep instanceof BRep || brep instanceof BRepWithUV)
                    averagedNormals = this.getVertexAveragedNormals(vertexIndices, i, outerWireNormals, wiresForVertices);
                if (outerWire.vertexIndicesLength() === polyType.triangle &&
                    !holes.has(i)) {
                    buildTriangle(vertexIndices, data, averagedNormals, this.geometryType, bufferGeometry, counters);
                }
                else if (outerWire.vertexIndicesLength() === polyType.rectangle &&
                    !holes.has(i)) {
                    buildQuad(vertexIndices, data, averagedNormals, i, this.geometryType, bufferGeometry, counters);
                }
                else {
                    buildPoly(vertexIndices, data, averagedNormals, i, this.geometryType, bufferGeometry, holes, counters);
                }
                if (counters.vertex_length / 3 + outerWire.vertexIndicesLength() > this.maxVertexLength) {
                    nextBuffer(bufferGeometries);
                }
            }
            bufferGeometry = undefined;
        };
    })();
    buildHoles = (() => {
        const vertex = new Vec3f();
        const vertexUv = new PositionUV();
        const vertexNormal = new PositionNormal();
        const innerWire = new InnerWire();
        const holes = new Map();
        let averagedNormals;
        return (brep, wireNormals, wiresForVertices) => {
            holes.clear();
            for (let i = 0, length = brep.innerWiresLength(); i < length; i++) {
                const outerWireId = brep.innerWires(i, innerWire).outerWire();
                if (holes.has(outerWireId)) {
                    const tmp = holes.get(outerWireId);
                    tmp.indices.push(tmp.vertices.length / 3);
                    holes.set(outerWireId, tmp);
                }
                else {
                    if (this.geometryType === TrimbimGeometryType.BRepWithUV)
                        holes.set(outerWireId, { indices: [0], vertices: [], normals: [], uvs: [] });
                    else
                        holes.set(outerWireId, { indices: [0], vertices: [], normals: [] });
                }
                const hole = holes.get(outerWireId);
                if (this.geometryType !== TrimbimGeometryType.BRepWithNormals)
                    averagedNormals = this.getVertexAveragedNormals(innerWire.vertexIndicesArray(), outerWireId, wireNormals, wiresForVertices);
                for (let j = 0, innerlength = innerWire.vertexIndicesLength(); j < innerlength; j++) {
                    if (this.geometryType === TrimbimGeometryType.BRep && brep instanceof BRep) {
                        brep.vertices(innerWire.vertexIndices(j), vertex);
                        hole.vertices.push(vertex.x(), vertex.y(), vertex.z());
                        hole.normals.push(averagedNormals[j * 3], averagedNormals[j * 3 + 1], averagedNormals[j * 3 + 2]);
                    }
                    else if (this.geometryType === TrimbimGeometryType.BRepWithUV && brep instanceof BRepWithUV) {
                        brep.vertices(innerWire.vertexIndices(j), vertexUv);
                        hole.vertices.push(vertexUv.position().x(), vertexUv.position().y(), vertexUv.position().z());
                        hole.uvs.push(vertexUv.uv().u(), vertexUv.uv().v());
                        hole.normals.push(averagedNormals[j * 3], averagedNormals[j * 3 + 1], averagedNormals[j * 3 + 2]);
                    }
                    else if (this.geometryType === TrimbimGeometryType.BRepWithNormals && brep instanceof BRepWithNormal) {
                        brep.vertices(innerWire.vertexIndices(j), vertexNormal);
                        hole.vertices.push(vertexNormal.position().x(), vertexNormal.position().y(), vertexNormal.position().z());
                        hole.normals.push(vertexNormal.normal().x() * normalLength, vertexNormal.normal().y() * normalLength, vertexNormal.normal().z() * normalLength);
                    }
                }
            }
            return holes;
        };
    })();
    pick(geometryIndex, ray, frustum) {
        return this.pickFace(geometryIndex, ray);
    }
    pickCenterPoint = (() => {
        const outerWire = new OuterWire();
        const hitPoints = [];
        const innerWire = new InnerWire();
        const innerWiresLUT = new Map();
        let center = new Vector3();
        let foundCenter;
        return (geometryIndex, ray, frustum) => {
            foundCenter = false;
            hitPoints.length = 0;
            innerWiresLUT.clear();
            const addToHitPoints = (center, indexArray, wire) => {
                if (center && frustum.containsPoint(center)) {
                    if (this.isFaceCenterPickable(brep, geometryIndex, center, indexArray, wire))
                        hitPoints.push({ point: center.clone(), snapType: 4 /* SnapType.CENTER_POINT */ });
                }
            };
            const brep = this.getBRep(geometryIndex);
            // create LUT for holes
            for (let i = 0, l = brep.innerWiresLength(); i < l; i++) {
                const index = brep.innerWires(i).outerWire();
                if (innerWiresLUT.has(index)) {
                    innerWiresLUT.get(index).push(i);
                }
                else {
                    innerWiresLUT.set(brep.innerWires(i).outerWire(), [i]);
                }
            }
            for (let i = 0, length = brep.outerWiresLength(); i < length; i++) {
                // get holes center
                if (innerWiresLUT.has(i)) {
                    const innerWireIndices = innerWiresLUT.get(i);
                    innerWireIndices.forEach(innerWireIndex => {
                        brep.innerWires(innerWireIndex, innerWire);
                        center = this.getFaceCenter(brep, innerWire, undefined);
                        addToHitPoints(center, undefined, innerWire);
                    });
                }
                brep.outerWires(i, outerWire);
                if (outerWire.vertexIndicesLength() <= 4)
                    continue;
                center = this.getFaceCenter(brep, outerWire, undefined);
                foundCenter = !!center || foundCenter;
                addToHitPoints(center, undefined, outerWire);
            }
            if (!foundCenter) {
                this.findCenterOnTriangulatedSurface(brep, addToHitPoints);
            }
            return hitPoints;
        };
    })();
    getFaceCenter = (() => {
        const center = new Vector3();
        const vec = new Vector3();
        return (brep, wire, indexArray) => {
            const indicesLength = wire ? wire.vertexIndicesLength() : indexArray.length;
            if (indicesLength < 4)
                return;
            center.set(0, 0, 0);
            for (let j = 0; j < indicesLength; j++) {
                const vertexIndex = wire ? wire.vertexIndices(j) : indexArray[j];
                this.getVertex(brep, vertexIndex, vec);
                center.addVectors(center, vec);
            }
            center.multiplyScalar(1 / indicesLength);
            return center.clone();
        };
    })();
    isTubeLikeShape = (() => {
        const vec = new Vector3();
        const vecA = new Vector3();
        const vecB = new Vector3();
        const vecC = new Vector3();
        const vecAB0 = new Vector3();
        const vecAB1 = new Vector3();
        const outerWire = new OuterWire();
        const plane = new Plane();
        const sharedParellelEdges = [];
        const outerWireIndiceForClosedEnds = [];
        const outerWireIndiceForTube = [];
        const verticesOnSamePlane0 = [];
        const verticesOnSamePlane1 = [];
        let wiresForVertices;
        return (geometryIndex) => {
            const brep = this.getBRep(geometryIndex);
            outerWireIndiceForClosedEnds.length = 0;
            outerWireIndiceForTube.length = 0;
            for (let i = 0, length = brep.outerWiresLength(); i < length; i++) {
                brep.outerWires(i, outerWire);
                if (outerWire.vertexIndicesLength() < 4)
                    return false;
                if (outerWire.vertexIndicesLength() === 4)
                    outerWireIndiceForTube.push(i);
                if (outerWire.vertexIndicesLength() > 4)
                    outerWireIndiceForClosedEnds.push(i);
            }
            if (outerWireIndiceForClosedEnds.length !== 0 && outerWireIndiceForClosedEnds.length !== 2 || outerWireIndiceForTube.length < 7)
                return false;
            sharedParellelEdges.length = 0;
            wiresForVertices = this.getWiresForVertices(brep);
            for (let i = 0, length = outerWireIndiceForTube.length; i < length; i++) {
                brep.outerWires(outerWireIndiceForTube[i], outerWire);
                for (let j = 0, l = outerWire.vertexIndicesLength(); j < l; j++) {
                    const vertexAIndex = outerWire.vertexIndices(j);
                    const vertexBIndex = (j === l - 1) ? outerWire.vertexIndices(0) : outerWire.vertexIndices(j + 1);
                    this.getVertex(brep, vertexAIndex, vecA);
                    this.getVertex(brep, vertexBIndex, vecB);
                    const wiresForVertexA = wiresForVertices.get(vertexAIndex).filter(w => !outerWireIndiceForClosedEnds.includes(w));
                    const wiresForVertexB = wiresForVertices.get(vertexBIndex).filter(w => !outerWireIndiceForClosedEnds.includes(w));
                    if (sharedParellelEdges.filter(e => e.includes(vertexAIndex) && e.includes(vertexBIndex)).length)
                        continue;
                    const wireForVerticesAB = wiresForVertexA.filter(w => wiresForVertexB.indexOf(w) !== -1).filter(w => w !== i);
                    if (wireForVerticesAB.length)
                        sharedParellelEdges.push([vertexAIndex, vertexBIndex]);
                }
            }
            // Shared edges are parallel
            this.getVertex(brep, sharedParellelEdges[0][0], vecA);
            this.getVertex(brep, sharedParellelEdges[0][1], vecB);
            vecAB0.subVectors(vecA, vecB).normalize();
            for (let i = 1, l = sharedParellelEdges.length; i < l; i++) {
                this.getVertex(brep, sharedParellelEdges[i][0], vecA);
                this.getVertex(brep, sharedParellelEdges[i][1], vecB);
                vecAB1.subVectors(vecA, vecB).normalize();
                if (Math.abs(vecAB0.dot(vecAB1)) <= 0.999)
                    return false;
                if (vecAB0.dot(vecAB1) < -0.999)
                    sharedParellelEdges[i] = [sharedParellelEdges[i][1], sharedParellelEdges[i][0]];
            }
            //The end points of share edges are on the same plane and form circle-like faces
            verticesOnSamePlane0.length = 0;
            verticesOnSamePlane0.push(sharedParellelEdges[0][0]);
            verticesOnSamePlane0.push(sharedParellelEdges[1][0]);
            verticesOnSamePlane0.push(sharedParellelEdges[2][0]);
            this.getVertex(brep, sharedParellelEdges[0][0], vecA);
            this.getVertex(brep, sharedParellelEdges[1][0], vecB);
            this.getVertex(brep, sharedParellelEdges[2][0], vecC);
            plane.setFromCoplanarPoints(vecA, vecB, vecC);
            for (let i = 3, l = sharedParellelEdges.length; i < l; i++) {
                this.getVertex(brep, sharedParellelEdges[i][0], vec);
                verticesOnSamePlane0.push(sharedParellelEdges[i][0]);
                if (plane.distanceToPoint(vec) > 0.001)
                    return false;
            }
            const center0 = this.getFaceCenter(brep, undefined, verticesOnSamePlane0);
            if (!this.isCircularFace(brep, center0, verticesOnSamePlane0, undefined))
                return false;
            verticesOnSamePlane1.length = 0;
            verticesOnSamePlane1.push(sharedParellelEdges[0][1]);
            verticesOnSamePlane1.push(sharedParellelEdges[1][1]);
            verticesOnSamePlane1.push(sharedParellelEdges[2][1]);
            this.getVertex(brep, sharedParellelEdges[0][1], vecA);
            this.getVertex(brep, sharedParellelEdges[1][1], vecB);
            this.getVertex(brep, sharedParellelEdges[2][1], vecC);
            plane.setFromCoplanarPoints(vecA, vecB, vecC);
            for (let i = 3, l = sharedParellelEdges.length; i < l; i++) {
                this.getVertex(brep, sharedParellelEdges[i][1], vec);
                verticesOnSamePlane1.push(sharedParellelEdges[i][1]);
                if (plane.distanceToPoint(vec) > 0.001)
                    return false;
            }
            const center1 = this.getFaceCenter(brep, undefined, verticesOnSamePlane1);
            if (!this.isCircularFace(brep, center1, verticesOnSamePlane1, undefined))
                return false;
            //End section vertices match end points of parallel shared edges
            if (outerWireIndiceForClosedEnds.length === 2) {
                verticesOnSamePlane0.sort((a, b) => a - b);
                verticesOnSamePlane1.sort((a, b) => a - b);
                for (const index of outerWireIndiceForClosedEnds) {
                    brep.outerWires(index, outerWire);
                    const vertexIndicesArray = Array.from(outerWire.vertexIndicesArray()).sort((a, b) => a - b);
                    if (!verticesOnSamePlane0.every((vertexIndex, index) => vertexIndicesArray[index] === vertexIndex) && !verticesOnSamePlane1.every((vertexIndex, index) => vertexIndicesArray[index] === vertexIndex))
                        return false;
                }
            }
            return true;
        };
    })();
    pickFace = (() => {
        const plane = new Plane();
        const pointsInside = [];
        const innerWiresLUT = new Map();
        const v0 = new Vector3();
        const v1 = new Vector3();
        const v2 = new Vector3();
        return (geometryIndex, ray) => {
            const brep = this.getBRep(geometryIndex);
            pointsInside.length = 0;
            innerWiresLUT.clear();
            for (let i = 0; i < brep.innerWiresLength(); i++) {
                const index = brep.innerWires(i).outerWire();
                if (innerWiresLUT.has(index)) {
                    innerWiresLUT.get(index).push(i);
                }
                else {
                    innerWiresLUT.set(brep.innerWires(i).outerWire(), [i]);
                }
            }
            const indexOffset = this.getVertexDataSize(this.geometryType);
            const data = this.getBrepData(brep, indexOffset);
            for (let i = 0, length = brep.outerWiresLength(); i < length; i++) {
                const vertexIndices = brep.outerWires(i).vertexIndicesArray();
                this.v0.set(0, 0, 0);
                this.v1.set(0, 0, 0);
                this.v2.set(0, 0, 0);
                this.n1.set(0, 0, 0);
                const outerWireIndicesLength = vertexIndices.length;
                if (outerWireIndicesLength === 3) {
                    let idx0 = vertexIndices[0];
                    let idx1 = vertexIndices[1];
                    let idx2 = vertexIndices[2];
                    idx0 *= indexOffset;
                    idx1 *= indexOffset;
                    idx2 *= indexOffset;
                    v0.set(data[idx0], data[idx0 + 1], data[idx0 + 2]);
                    v1.set(data[idx1], data[idx1 + 1], data[idx1 + 2]);
                    v2.set(data[idx2], data[idx2 + 1], data[idx2 + 2]);
                    const result = this.intersectTriangle(ray, v0, v1, v2);
                    if (result) {
                        pointsInside.push(result);
                    }
                    continue;
                }
                const idx0 = vertexIndices[0] * indexOffset;
                this.v0.set(data[idx0], data[idx0 + 1], data[idx0 + 2]);
                getNormalFromTrimBIM(this.n1, data, vertexIndices, indexOffset);
                plane.setFromNormalAndCoplanarPoint(this.n1, this.v0);
                if (!ray.intersectPlane(plane, this.v1)) {
                    continue;
                }
                if (innerWiresLUT.has(i)) {
                    const innerWires = innerWiresLUT.get(i);
                    if (this.insideHole(this.v1, plane, innerWires, brep, data)) {
                        continue;
                    }
                }
                if (this.pointInsidePolygon(this.v1, data, vertexIndices, indexOffset, plane)) {
                    pointsInside.push({
                        point: this.v1.clone(),
                        normal: plane.normal.clone()
                    });
                }
            }
            return pointsInside;
        };
    })();
    pickLine = (() => {
        const outerWire = new OuterWire();
        const vecA = new Vector3();
        const vecB = new Vector3();
        const nA = new Vector3();
        const nB = new Vector3();
        const point = new Vector3();
        const outerWireNormals = [];
        let wiresForVertices;
        return (geometryIndex, ray, frustum) => {
            const brep = this.getBRep(geometryIndex);
            outerWireNormals.length = 0;
            this.getOuterWireNormals(brep, outerWireNormals);
            wiresForVertices = this.getWiresForVertices(brep);
            const result = [];
            for (let i = 0, length = brep.outerWiresLength(); i < length; i++) {
                brep.outerWires(i, outerWire);
                for (let j = 0, l = outerWire.vertexIndicesLength(); j < l; j++) {
                    const vertexAIndex = outerWire.vertexIndices(j);
                    const vertexBIndex = (j === l - 1) ? outerWire.vertexIndices(0) : outerWire.vertexIndices(j + 1);
                    this.getVertex(brep, vertexAIndex, vecA);
                    this.getVertex(brep, vertexBIndex, vecB);
                    ray.distanceSqToSegment(vecA, vecB, undefined, point);
                    if (frustum.containsPoint(point)) {
                        const wiresForVertexA = wiresForVertices.get(vertexAIndex);
                        const wiresForVertexB = wiresForVertices.get(vertexBIndex);
                        const wireForVerticesAB = wiresForVertexA.filter(w => wiresForVertexB.indexOf(w) !== -1).filter(w => w !== i);
                        nA.fromArray(outerWireNormals, wireForVerticesAB[0] * 3);
                        nB.fromArray(outerWireNormals, i * 3);
                        if (wireForVerticesAB.length &&
                            this.trimbimSettings.surfaceSmoothing && nA.dot(nB) > this.surfaceSmoothAngle)
                            continue;
                        result.push({ point: point.clone(), normal: nB.clone(), snapLineStart: vecA.clone(), snapLineEnd: vecB.clone() });
                    }
                }
            }
            return result;
        };
    })();
    pickClipPlaneSectionLine = (() => {
        const outerWire = new OuterWire();
        const vecA = new Vector3();
        const vecB = new Vector3();
        const point = new Vector3();
        const line = new Line3();
        const intersectPoints = [];
        return (geometryIndex, ray, frustum, clipPlanes) => {
            const brep = this.getBRep(geometryIndex);
            const hits = [];
            for (let i = 0, length = brep.outerWiresLength(); i < length; i++) {
                brep.outerWires(i, outerWire);
                this.getVertex(brep, outerWire.vertexIndices(outerWire.vertexIndicesLength() - 1), vecB);
                for (const clipPlane of clipPlanes) {
                    intersectPoints.length = 0;
                    for (let j = 0, l = outerWire.vertexIndicesLength(); j < l; j++) {
                        this.getVertex(brep, outerWire.vertexIndices(j), vecA);
                        line.set(vecA, vecB);
                        if (clipPlane.intersectsLine(line)) {
                            clipPlane.intersectLine(line, point);
                            if (!intersectPoints.some(p => p.equals(point)))
                                intersectPoints.push(point.clone());
                        }
                        vecB.copy(vecA);
                    }
                    if (intersectPoints.length === 2) {
                        ray.distanceSqToSegment(intersectPoints[0], intersectPoints[1], undefined, point);
                        if (frustum.containsPoint(point))
                            hits.push({ point: point.clone(), snapLineStart: intersectPoints[0].clone(), snapLineEnd: intersectPoints[1].clone() });
                    }
                }
            }
            return hits;
        };
    })();
    pickClipPlaneSectionPoint = (() => {
        const outerWire = new OuterWire();
        const vecA = new Vector3();
        const vecB = new Vector3();
        const point = new Vector3();
        const line = new Line3();
        const intersectPoints = [];
        return (geometryIndex, frustum, clipPlanes) => {
            const brep = this.getBRep(geometryIndex);
            const hits = [];
            intersectPoints.length = 0;
            for (let i = 0, length = brep.outerWiresLength(); i < length; i++) {
                brep.outerWires(i, outerWire);
                this.getVertex(brep, outerWire.vertexIndices(outerWire.vertexIndicesLength() - 1), vecB);
                for (const clipPlane of clipPlanes) {
                    for (let j = 0, l = outerWire.vertexIndicesLength(); j < l; j++) {
                        this.getVertex(brep, outerWire.vertexIndices(j), vecA);
                        line.set(vecA, vecB);
                        if (clipPlane.intersectsLine(line)) {
                            clipPlane.intersectLine(line, point);
                            if (!intersectPoints.some(p => p.equals(point)))
                                intersectPoints.push(point.clone());
                        }
                        vecB.copy(vecA);
                    }
                }
            }
            intersectPoints.forEach((p) => {
                if (frustum.containsPoint(p))
                    hits.push({ point: p.clone() });
            });
            return hits;
        };
    })();
    pickPoint = (() => {
        const position = new Vector3();
        return (geometryIndex, ray, frustum) => {
            const brep = this.getBRep(geometryIndex);
            const result = [];
            for (let i = 0, length = brep.verticesLength(); i < length; i++) {
                this.getVertex(brep, i, position);
                if (frustum.containsPoint(position)) {
                    result.push({ point: position.clone() });
                }
            }
            return result;
        };
    })();
    // TODO: Intersect TrimBIM definitions directly, to work even when geometry was not cached?
    intersectCapsule(geometryIndex, capsule, intersection) {
        const cached = this.getCachedGeometry(geometryIndex);
        if (!cached)
            return false;
        return TrimbimUtils.meshCapsuleIntersect(cached, capsule, intersection);
    }
    getOuterWireNormals = (() => {
        return (brep, outputs) => {
            const outerLength = brep.outerWiresLength();
            for (let outerWireIndex = 0; outerWireIndex < outerLength; outerWireIndex++) {
                const outerWire = brep.outerWires(outerWireIndex);
                const normal = this.calculateWireNormal(brep, outerWire);
                outputs.push(normal.x, normal.y, normal.z);
            }
        };
    })();
    calculateWireNormal = (() => {
        const vecA = new Vector3();
        const vecB = new Vector3();
        const wireNormal = new Vector3();
        const vertexNormal = new PositionNormal();
        const normal = new Vec3f();
        return (brep, outerWire) => {
            const vertexCount = outerWire.vertexIndicesLength();
            if (!(brep instanceof BRepWithNormal) && (brep.verticesLength() <= 2 || vertexCount <= 2))
                return wireNormal.set(1, 0, 0);
            wireNormal.set(0, 0, 0);
            for (let i = 0; i < vertexCount; i++) {
                if (brep instanceof BRepWithNormal) {
                    brep.vertices(i, vertexNormal).normal(normal);
                    wireNormal.x += normal.x();
                    wireNormal.y += normal.y();
                    wireNormal.z += normal.z();
                }
                else {
                    const j = (i + 1) % vertexCount;
                    this.getVertex(brep, outerWire.vertexIndices(i), vecA);
                    this.getVertex(brep, outerWire.vertexIndices(j), vecB);
                    wireNormal.x += (vecA.y - vecB.y) * (vecA.z + vecB.z);
                    wireNormal.y += (vecA.z - vecB.z) * (vecA.x + vecB.x);
                    wireNormal.z += (vecA.x - vecB.x) * (vecA.y + vecB.y);
                }
            }
            return wireNormal.normalize();
        };
    })();
    getWiresForVertices = (() => {
        const outerWire = new OuterWire();
        const innerWire = new InnerWire();
        const wiresForVerticesMap = new Map();
        return (brep) => {
            wiresForVerticesMap.clear();
            const outerWireLength = brep.outerWiresLength();
            for (let outerWireIndex = 0; outerWireIndex < outerWireLength; outerWireIndex++) {
                brep.outerWires(outerWireIndex, outerWire);
                for (let i = 0, length = outerWire.vertexIndicesLength(); i < length; i++) {
                    const vertexIndex = outerWire.vertexIndices(i);
                    wiresForVerticesMap.has(vertexIndex)
                        ? wiresForVerticesMap.get(vertexIndex).push(outerWireIndex)
                        : wiresForVerticesMap.set(vertexIndex, [outerWireIndex]);
                }
            }
            for (let innerrWireIndex = 0; innerrWireIndex < brep.innerWiresLength(); innerrWireIndex++) {
                const index = brep.innerWires(innerrWireIndex).outerWire();
                brep.innerWires(innerrWireIndex, innerWire);
                for (let i = 0, length = innerWire.vertexIndicesLength(); i < length; i++) {
                    const vertexIndex = innerWire.vertexIndices(i);
                    wiresForVerticesMap.has(vertexIndex)
                        ? wiresForVerticesMap.get(vertexIndex).push(index)
                        : wiresForVerticesMap.set(vertexIndex, [index]);
                }
            }
            return wiresForVerticesMap;
        };
    })();
    getVertexAveragedNormals = (() => {
        let normals;
        const normal = new Vector3();
        const currentWirefaceNormal = new Vector3();
        const outerWireFaceNormal = new Vector3();
        return (vertexIndices, outerWireIndex, wireNormals, wiresForVertices) => {
            if (!normals || normals.length < vertexIndices.length * 3)
                normals = new Int16Array(vertexIndices.length * 3);
            outerWireFaceNormal.fromArray(wireNormals, outerWireIndex * 3);
            for (let i = 0; i < vertexIndices.length; i++) {
                if (this.trimbimSettings.surfaceSmoothing) {
                    const wiresForVertex = wiresForVertices.get(vertexIndices[i]);
                    normal.set(0, 0, 0);
                    if (!wiresForVertex || !wiresForVertex.length)
                        normal.set(1, 0, 0);
                    else if (wiresForVertex.length === 1)
                        normal.fromArray(wireNormals, wiresForVertex[0] * 3);
                    else {
                        for (const wireIndex of wiresForVertex) {
                            currentWirefaceNormal.fromArray(wireNormals, wireIndex * 3);
                            const dotProduct = outerWireFaceNormal.dot(currentWirefaceNormal);
                            if (dotProduct > this.surfaceSmoothAngle) {
                                normal.add(currentWirefaceNormal);
                            }
                        }
                    }
                }
                else {
                    normal.copy(outerWireFaceNormal);
                }
                normal.normalize().multiplyScalar(normalLength);
                normal.toArray(normals, i * 3);
            }
            return normals;
        };
    })();
    getVertex = (() => {
        const vertex = new Vec3f();
        const vertexUv = new PositionUV();
        const vertexNormal = new PositionNormal();
        return (brep, i, out) => {
            if (brep instanceof BRep)
                brep.vertices(i, vertex);
            else if (brep instanceof BRepWithNormal)
                brep.vertices(i, vertexNormal).position(vertex);
            else if (brep instanceof BRepWithUV)
                brep.vertices(i, vertexUv).position(vertex);
            out.set(vertex.x(), vertex.y(), vertex.z());
        };
    })();
    insideHole = (() => {
        return (point, plane, indices, brep, data) => {
            let indexOffset;
            if (this.geometryType === TrimbimGeometryType.BRepWithUV) {
                indexOffset = 5;
            }
            else if (this.geometryType === TrimbimGeometryType.BRepWithNormals) {
                indexOffset = 6;
            }
            else {
                indexOffset = 3;
            }
            for (let j = 0, l = indices.length; j < l; j++) {
                const vertexIndices = brep.innerWires(indices[j]).vertexIndicesArray();
                if (this.pointInsidePolygon(point, data, vertexIndices, indexOffset, plane)) {
                    return true;
                }
            }
            return false;
        };
    })();
    intersectTriangle = (() => {
        const triangle = new Triangle();
        const v0 = new Vector3();
        return (ray, a, b, c) => {
            triangle.a = a;
            triangle.b = b;
            triangle.c = c;
            if (ray.intersectTriangle(a, b, c, false, v0))
                return { point: v0.clone(), normal: triangle.getNormal(new Vector3()) };
        };
    })();
    createOrthonormalBasis(refAxis, axis0, axis1) {
        if (Math.abs(refAxis.x) >= Math.abs(refAxis.y)) {
            // w.x or w.z is the largest magnitude component, swap them
            const invLength = 1.0 / Math.sqrt(refAxis.x * refAxis.x + refAxis.z * refAxis.z);
            axis0.set(-refAxis.z * invLength, 0.0, refAxis.x * invLength);
            axis1.set(refAxis.y * axis0.z, refAxis.z * axis0.x - refAxis.x * axis0.z, -refAxis.y * axis0.x);
        }
        else {
            // w.y or w.z is the largest magnitude component, swap them
            const invLength = 1.0 / Math.sqrt(refAxis.y * refAxis.y + refAxis.z * refAxis.z);
            axis0.set(0.0, refAxis.z * invLength, -refAxis.y * invLength);
            axis1.set(refAxis.y * axis0.z - refAxis.z * axis0.y, -refAxis.x * axis0.z, refAxis.x * axis0.y);
        }
        axis0.normalize();
        axis1.normalize();
    }
    pointInsidePolygon = (() => {
        const axis1 = new Vector3();
        const axis0 = new Vector3();
        const vector3 = new Vector3();
        // Optimized version of https://wrf.ecse.rpi.edu//Research/Short_Notes/pnpoly.html
        return (point, data, vertexIndices, indexOffset, plane) => {
            this.createOrthonormalBasis(plane.normal, axis0, axis1);
            const count = vertexIndices.length;
            const lastIndex = vertexIndices[count - 1] * indexOffset;
            const pj = vector3
                .set(data[lastIndex], data[lastIndex + 1], data[lastIndex + 2])
                .sub(point);
            let jx = pj.dot(axis1);
            let jy = pj.dot(axis0);
            let c = false;
            for (let i = 0; i < count; i++) {
                const index = vertexIndices[i] * indexOffset;
                const pi = vector3.set(data[index], data[index + 1], data[index + 2]).sub(point);
                const ix = pi.dot(axis1);
                const iy = pi.dot(axis0);
                if (iy > 0 !== jy > 0) {
                    if (0 < ((jx - ix) * -iy) / (jy - iy) + ix) {
                        c = !c;
                    }
                }
                jx = ix;
                jy = iy;
            }
            return c;
        };
    })();
}
export class BRepGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType = TrimbimGeometryType.BRep;
    getBRep = (() => {
        const bRep = new BRep();
        return (idx) => {
            return this.geometry.bReps(idx, bRep);
        };
    })();
    createGeometryPrototypes() {
        for (let i = 0, l = this.geometry.bRepsLength(); i < l; i++) {
            const poly = this.getBRep(i);
            this.setGeometryPrototype(i, this.createGeometryPrototype(poly));
        }
    }
}
export class BRepWithUVGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType = TrimbimGeometryType.BRepWithUV;
    getBRep = (() => {
        const bRep = new BRepWithUV();
        return (idx) => {
            return this.geometry.bRepWithUvs(idx, bRep);
        };
    })();
    createGeometryPrototypes() {
        for (let i = 0, l = this.geometry.bRepWithUvsLength(); i < l; i++) {
            const poly = this.getBRep(i);
            this.setGeometryPrototype(i, this.createGeometryPrototype(poly));
        }
    }
}
export class BRepWithNormalsGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType = TrimbimGeometryType.BRepWithNormals;
    getBRep = (() => {
        const bRep = new BRepWithNormal();
        return (idx) => {
            return this.geometry.bRepWithNormals(idx, bRep);
        };
    })();
    createGeometryPrototypes() {
        for (let i = 0, l = this.geometry.bRepWithNormalsLength(); i < l; i++) {
            const poly = this.getBRep(i);
            this.setGeometryPrototype(i, this.createGeometryPrototype(poly));
        }
    }
}
const buildQuad = (() => {
    const v0 = new Vector3();
    const v1 = new Vector3();
    const v2 = new Vector3();
    const v3 = new Vector3();
    const v4 = new Vector3();
    const v5 = new Vector3();
    const v6 = new Vector3();
    const n1 = new Vector3();
    const n2 = new Vector3();
    let idx0 = 0;
    let idx1 = 0;
    let idx2 = 0;
    let idx3 = 0;
    return (vertexIndices, data, averagedNormals, i, type, geometry, counters) => {
        idx0 = vertexIndices[0];
        idx1 = vertexIndices[1];
        idx2 = vertexIndices[2];
        idx3 = vertexIndices[3];
        if (type === TrimbimGeometryType.BRep) {
            idx0 *= 3;
            idx1 *= 3;
            idx2 *= 3;
            idx3 *= 3;
        }
        else if (type === TrimbimGeometryType.BRepWithUV) {
            idx0 *= 5;
            idx1 *= 5;
            idx2 *= 5;
            idx3 *= 5;
        }
        else if (type === TrimbimGeometryType.BRepWithNormals) {
            idx0 *= 6;
            idx1 *= 6;
            idx2 *= 6;
            idx3 *= 6;
        }
        v0.set(data[idx0], data[idx0 + 1], data[idx0 + 2]);
        v1.set(data[idx1], data[idx1 + 1], data[idx1 + 2]);
        v2.set(data[idx2], data[idx2 + 1], data[idx2 + 2]);
        v3.set(data[idx3], data[idx3 + 1], data[idx3 + 2]);
        v4.copy(v1);
        v5.copy(v2);
        v6.copy(v3);
        v4.sub(v0);
        v5.sub(v0);
        v6.sub(v0);
        n1.crossVectors(v4, v5);
        n2.crossVectors(v5, v6);
        //Check if convex
        if (n1.dot(n2) > 0) {
            geometry.indices[counters.index_count] = counters.vertex_count;
            geometry.indices[counters.index_count + 1] = counters.vertex_count + 1;
            geometry.indices[counters.index_count + 2] = counters.vertex_count + 3;
            geometry.indices[counters.index_count + 3] = counters.vertex_count + 3;
            geometry.indices[counters.index_count + 4] = counters.vertex_count + 1;
            geometry.indices[counters.index_count + 5] = counters.vertex_count + 2;
            counters.index_count += 6;
            geometry.positions[counters.vertex_length] = v0.x;
            geometry.positions[counters.vertex_length + 1] = v0.y;
            geometry.positions[counters.vertex_length + 2] = v0.z;
            geometry.positions[counters.vertex_length + 3] = v1.x;
            geometry.positions[counters.vertex_length + 4] = v1.y;
            geometry.positions[counters.vertex_length + 5] = v1.z;
            geometry.positions[counters.vertex_length + 6] = v2.x;
            geometry.positions[counters.vertex_length + 7] = v2.y;
            geometry.positions[counters.vertex_length + 8] = v2.z;
            geometry.positions[counters.vertex_length + 9] = v3.x;
            geometry.positions[counters.vertex_length + 10] = v3.y;
            geometry.positions[counters.vertex_length + 11] = v3.z;
            if (type !== TrimbimGeometryType.BRepWithNormals) {
                geometry.normals[counters.normal_length] = averagedNormals[0];
                geometry.normals[counters.normal_length + 1] = averagedNormals[1];
                geometry.normals[counters.normal_length + 2] = averagedNormals[2];
                geometry.normals[counters.normal_length + 3] = averagedNormals[3];
                geometry.normals[counters.normal_length + 4] = averagedNormals[4];
                geometry.normals[counters.normal_length + 5] = averagedNormals[5];
                geometry.normals[counters.normal_length + 6] = averagedNormals[6];
                geometry.normals[counters.normal_length + 7] = averagedNormals[7];
                geometry.normals[counters.normal_length + 8] = averagedNormals[8];
                geometry.normals[counters.normal_length + 9] = averagedNormals[9];
                geometry.normals[counters.normal_length + 10] = averagedNormals[10];
                geometry.normals[counters.normal_length + 11] = averagedNormals[11];
                counters.normal_length += 12;
            }
            counters.vertex_count += 4;
            counters.vertex_length += 12;
            if (type === TrimbimGeometryType.BRepWithUV) {
                geometry.uvs[counters.uv_length] = data[idx0 + 3];
                geometry.uvs[counters.uv_length + 1] = data[idx0 + 4];
                geometry.uvs[counters.uv_length + 2] = data[idx1 + 3];
                geometry.uvs[counters.uv_length + 3] = data[idx1 + 4];
                geometry.uvs[counters.uv_length + 4] = data[idx2 + 3];
                geometry.uvs[counters.uv_length + 5] = data[idx2 + 4];
                geometry.uvs[counters.uv_length + 6] = data[idx3 + 3];
                geometry.uvs[counters.uv_length + 7] = data[idx3 + 4];
                counters.uv_length += 8;
            }
            else if (type === TrimbimGeometryType.BRepWithNormals) {
                geometry.normals[counters.normal_length] = data[idx0 + 3] * normalLength;
                geometry.normals[counters.normal_length + 1] = data[idx0 + 4] * normalLength;
                geometry.normals[counters.normal_length + 2] = data[idx0 + 5] * normalLength;
                geometry.normals[counters.normal_length + 3] = data[idx1 + 3] * normalLength;
                geometry.normals[counters.normal_length + 4] = data[idx1 + 4] * normalLength;
                geometry.normals[counters.normal_length + 5] = data[idx1 + 5] * normalLength;
                geometry.normals[counters.normal_length + 6] = data[idx2 + 3] * normalLength;
                geometry.normals[counters.normal_length + 7] = data[idx2 + 4] * normalLength;
                geometry.normals[counters.normal_length + 8] = data[idx2 + 5] * normalLength;
                geometry.normals[counters.normal_length + 9] = data[idx3 + 3] * normalLength;
                geometry.normals[counters.normal_length + 10] = data[idx3 + 4] * normalLength;
                geometry.normals[counters.normal_length + 11] = data[idx3 + 5] * normalLength;
                counters.normal_length += 12;
            }
        }
        else {
            buildPoly(vertexIndices, data, averagedNormals, i, type, geometry, undefined, counters);
        }
    };
})();
const buildTriangle = (() => {
    return (vertexIndices, data, averagedNormals, type, geometry, counters) => {
        let idx0 = vertexIndices[0];
        let idx1 = vertexIndices[1];
        let idx2 = vertexIndices[2];
        if (type === TrimbimGeometryType.BRep) {
            idx0 *= 3;
            idx1 *= 3;
            idx2 *= 3;
        }
        else if (type === TrimbimGeometryType.BRepWithUV) {
            idx0 *= 5;
            idx1 *= 5;
            idx2 *= 5;
            geometry.uvs[counters.uv_length] = data[idx0 + 3];
            geometry.uvs[counters.uv_length + 1] = data[idx0 + 4];
            geometry.uvs[counters.uv_length + 2] = data[idx1 + 3];
            geometry.uvs[counters.uv_length + 3] = data[idx1 + 4];
            geometry.uvs[counters.uv_length + 4] = data[idx2 + 3];
            geometry.uvs[counters.uv_length + 5] = data[idx2 + 4];
            counters.uv_length += 6;
        }
        else if (type === TrimbimGeometryType.BRepWithNormals) {
            idx0 *= 6;
            idx1 *= 6;
            idx2 *= 6;
            geometry.normals.set([
                geometry.normals[counters.normal_length] = data[idx0 + 3] * normalLength,
                geometry.normals[counters.normal_length + 1] = data[idx0 + 4] * normalLength,
                geometry.normals[counters.normal_length + 2] = data[idx0 + 5] * normalLength,
                geometry.normals[counters.normal_length + 3] = data[idx1 + 3] * normalLength,
                geometry.normals[counters.normal_length + 4] = data[idx1 + 4] * normalLength,
                geometry.normals[counters.normal_length + 5] = data[idx1 + 5] * normalLength,
                geometry.normals[counters.normal_length + 6] = data[idx2 + 3] * normalLength,
                geometry.normals[counters.normal_length + 7] = data[idx2 + 4] * normalLength,
                geometry.normals[counters.normal_length + 8] = data[idx2 + 5] * normalLength
            ], counters.normal_length);
            counters.normal_length += 9;
        }
        geometry.indices[counters.index_count] = counters.vertex_count;
        geometry.indices[counters.index_count + 1] = counters.vertex_count + 1;
        geometry.indices[counters.index_count + 2] = counters.vertex_count + 2;
        counters.index_count += 3;
        geometry.positions[counters.vertex_length] = data[idx0 + 0];
        geometry.positions[counters.vertex_length + 1] = data[idx0 + 1];
        geometry.positions[counters.vertex_length + 2] = data[idx0 + 2];
        geometry.positions[counters.vertex_length + 3] = data[idx1 + 0];
        geometry.positions[counters.vertex_length + 4] = data[idx1 + 1];
        geometry.positions[counters.vertex_length + 5] = data[idx1 + 2];
        geometry.positions[counters.vertex_length + 6] = data[idx2 + 0];
        geometry.positions[counters.vertex_length + 7] = data[idx2 + 1];
        geometry.positions[counters.vertex_length + 8] = data[idx2 + 2];
        if (type !== TrimbimGeometryType.BRepWithNormals) {
            geometry.normals[counters.normal_length] = averagedNormals[0];
            geometry.normals[counters.normal_length + 1] = averagedNormals[1];
            geometry.normals[counters.normal_length + 2] = averagedNormals[2];
            geometry.normals[counters.normal_length + 3] = averagedNormals[3];
            geometry.normals[counters.normal_length + 4] = averagedNormals[4];
            geometry.normals[counters.normal_length + 5] = averagedNormals[5];
            geometry.normals[counters.normal_length + 6] = averagedNormals[6];
            geometry.normals[counters.normal_length + 7] = averagedNormals[7];
            geometry.normals[counters.normal_length + 8] = averagedNormals[8];
            counters.normal_length += 9;
        }
        counters.vertex_count += 3;
        counters.vertex_length += 9;
    };
})();
const buildPoly = (() => {
    const n1 = new Vector3();
    return (vertexIndices, data, averagedNormals, i, type, geometry, holes, counters) => {
        const outer_length = vertexIndices.length;
        const offset = counters.vertex_length;
        if (type === TrimbimGeometryType.BRep) {
            for (let j = 0; j < outer_length; j++) {
                const index = vertexIndices[j] * 3;
                geometry.positions[counters.vertex_length] = data[index];
                geometry.positions[counters.vertex_length + 1] = data[index + 1];
                geometry.positions[counters.vertex_length + 2] = data[index + 2];
                geometry.normals.set([averagedNormals[j * 3], averagedNormals[j * 3 + 1], averagedNormals[j * 3 + 2]], counters.normal_length);
                counters.vertex_count += 1;
                counters.vertex_length += 3;
                counters.normal_length += 3;
            }
        }
        else if (type === TrimbimGeometryType.BRepWithUV) {
            for (let j = 0; j < outer_length; j++) {
                const index = vertexIndices[j] * 5;
                geometry.positions[counters.vertex_length] = data[index];
                geometry.positions[counters.vertex_length + 1] = data[index + 1];
                geometry.positions[counters.vertex_length + 2] = data[index + 2];
                geometry.normals.set([averagedNormals[j * 3], averagedNormals[j * 3 + 1], averagedNormals[j * 3 + 2]], counters.normal_length);
                counters.vertex_count += 1;
                counters.vertex_length += 3;
                counters.normal_length += 3;
                geometry.uvs[counters.uv_length] = data[index + 3];
                geometry.uvs[counters.uv_length + 1] = data[index + 4];
                counters.uv_length += 2;
            }
        }
        else if (type === TrimbimGeometryType.BRepWithNormals) {
            for (let j = 0; j < outer_length; j++) {
                const index = vertexIndices[j] * 6;
                geometry.positions[counters.vertex_length] = data[index];
                geometry.positions[counters.vertex_length + 1] = data[index + 1];
                geometry.positions[counters.vertex_length + 2] = data[index + 2];
                counters.vertex_count += 1;
                counters.vertex_length += 3;
                geometry.normals[counters.normal_length] = data[index + 3] * normalLength;
                geometry.normals[counters.normal_length + 1] = data[index + 4] * normalLength;
                geometry.normals[counters.normal_length + 2] = data[index + 5] * normalLength;
                counters.normal_length += 3;
            }
        }
        calculateNormalFromPositions(geometry.positions, n1, (counters.vertex_length - offset) / 3, offset);
        let holes_idx;
        if (holes && holes.has(i)) {
            const hole = holes.get(i);
            holes_idx = hole.indices.map(x => x + outer_length);
            geometry.positions.set(hole.vertices, counters.vertex_length);
            counters.vertex_length += hole.vertices.length;
            counters.vertex_count += hole.vertices.length / 3;
            geometry.normals.set(hole.normals, counters.normal_length);
            counters.normal_length += hole.vertices.length;
            if (type === TrimbimGeometryType.BRepWithUV) {
                geometry.uvs.set(hole.uvs, counters.uv_length);
                counters.uv_length += (hole.vertices.length / 3) * 2;
            }
        }
        const earcutData = new Float32Array(geometry.positions.buffer, offset * 4, counters.vertex_length - offset);
        // earcut is 2D algorithm, use largest 2 dimensions for points projection
        const idx = getProjectionDimensions(earcutData, n1);
        earcut(earcutData, holes_idx, 3, idx[0], idx[1], (i0, i1, i2) => {
            geometry.indices[counters.index_count++] = i0 + offset / 3;
            geometry.indices[counters.index_count++] = i1 + offset / 3;
            geometry.indices[counters.index_count++] = i2 + offset / 3;
        });
    };
})();
const getNormalFromTrimBIM = (target, data, vertexIndices, indexOffset) => {
    target.set(0, 0, 0);
    for (let i = 0, length = vertexIndices.length; i < length; i++) {
        const j = (i + 1) % length;
        const iIndex = vertexIndices[i] * indexOffset;
        const jIndex = vertexIndices[j] * indexOffset;
        target.x += (data[iIndex + 1] - data[jIndex + 1]) * (data[iIndex + 2] + data[jIndex + 2]);
        target.y += (data[iIndex + 2] - data[jIndex + 2]) * (data[iIndex] + data[jIndex]);
        target.z += (data[iIndex] - data[jIndex]) * (data[iIndex + 1] + data[jIndex + 1]);
    }
    target.normalize();
};
function getProjectionDimensions(positions, normal) {
    const x = Math.abs(normal.x);
    const y = Math.abs(normal.y);
    const z = Math.abs(normal.z);
    return z > x && z > y ? normal.z > 0 ? [0, 1] : [1, 0] :
        y > x && y > z ? normal.y > 0 ? [2, 0] : [0, 2] :
            normal.x > 0 ? [1, 2] : [2, 1];
}
//# sourceMappingURL=BRepGeometryBuilder.js.map