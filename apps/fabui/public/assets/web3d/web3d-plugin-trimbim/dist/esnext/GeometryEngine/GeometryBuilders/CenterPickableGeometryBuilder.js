import { SurfaceSmoothingGeometryBuilder } from "./SurfaceSmoothingGeometryBuilder.js";
import { Plane, Vector3 } from "three";
import { BRep, BRepWithNormal, BRepWithUV, OuterWire } from "../../TrimBim_generated/index.js";
export class CenterPickableGeometryBuilder extends SurfaceSmoothingGeometryBuilder {
    faceCenterPickableMap = new Map();
    get checkSum() {
        return this.checksum;
    }
    get modelIDHash() {
        return this.modelIdHash;
    }
    isFaceCenterPickable(geometry, geometryIndex, center, indexArray, wire) {
        const key = this.checksum.clear().add(this.modelIdHash).add(geometryIndex).add(center.x).add(center.y).add(center.z).get();
        let value = this.faceCenterPickableMap.get(key);
        if (value !== undefined)
            return value;
        value = this.isCircularFace(geometry, center, indexArray, wire);
        this.faceCenterPickableMap.set(key, value);
        return value;
    }
    isCircularFace = (() => {
        const vec0 = new Vector3();
        const vecA = new Vector3();
        const vec0A = new Vector3();
        const vecB = new Vector3();
        const vec0B = new Vector3();
        const vecSub = new Vector3();
        let isCircularFace;
        return (geometry, center, indexArray, wire) => {
            let distanceToCenter;
            const length = wire ? wire.vertexIndicesLength() : indexArray.length;
            // check whether vertices are at the same distance to center
            for (let j = 0; j < length; j++) {
                const vertexIndex = wire ? wire.vertexIndices(j) : indexArray[j];
                this.getVertex(geometry, vertexIndex, vec0);
                if (!distanceToCenter || distanceToCenter < 0.001)
                    distanceToCenter = vec0.sub(center).length();
                else {
                    vecSub.copy(vec0.sub(center));
                    if (Math.abs(1 - (distanceToCenter / vecSub.length())) > 0.01 && vecSub.length() > 0.001) {
                        isCircularFace = false;
                        break;
                    }
                }
                if (j === length - 1)
                    isCircularFace = true;
            }
            // check each vertex has two closest neighbor at the same distance
            if (isCircularFace) {
                if (length > 50)
                    return isCircularFace;
                if (wire) {
                    for (let j = 0; j < length; j++) {
                        const vertexIndex = wire.vertexIndices(j);
                        const vertexAIndex = (j === 0) ? wire.vertexIndices(length - 1) : wire.vertexIndices(j - 1);
                        const vertexBIndex = (j === length - 1) ? wire.vertexIndices(0) : wire.vertexIndices(j + 1);
                        this.getVertex(geometry, vertexIndex, vec0);
                        this.getVertex(geometry, vertexAIndex, vecA);
                        this.getVertex(geometry, vertexBIndex, vecB);
                        if (Math.abs(1 - (vec0A.subVectors(vec0, vecA).length() / vec0B.subVectors(vec0, vecB).length())) > 0.01) {
                            isCircularFace = false;
                            break;
                        }
                    }
                }
                else {
                    for (let i = 0; i < length; i++) {
                        const distanceArray = [];
                        this.getVertex(geometry, indexArray[i], vec0);
                        for (let j = 0; j < length; j++) {
                            if (j === i)
                                continue;
                            this.getVertex(geometry, indexArray[j], vecA);
                            const distance = vecSub.subVectors(vec0, vecA).length();
                            if (distance)
                                distanceArray.push(distance);
                        }
                        distanceArray.sort((a, b) => a - b);
                        if (Math.abs(1 - (distanceArray[0] / distanceArray[1])) > 0.01) {
                            isCircularFace = false;
                            break;
                        }
                    }
                }
            }
            return isCircularFace;
        };
    })();
    findCenterOnTriangulatedSurface = (() => {
        const vec = new Vector3();
        const faceCenter = new Vector3();
        return (geometry, callback) => {
            const indicesArray = this.findTrianglesOnSamePlane(geometry);
            indicesArray.forEach(array => {
                const set = new Set(array);
                faceCenter.set(0, 0, 0);
                set.forEach(vertexIndex => {
                    this.getVertex(geometry, vertexIndex, vec);
                    faceCenter.addVectors(faceCenter, vec);
                });
                faceCenter.multiplyScalar(1 / set.size);
                callback(faceCenter, Array.from(set), undefined);
            });
        };
    })();
    findTrianglesOnSamePlane = (() => {
        const vecA = new Vector3();
        const vecB = new Vector3();
        const vecC = new Vector3();
        const plane1 = new Plane();
        const plane2 = new Plane();
        const outerWire = new OuterWire();
        const verticesIndexesOnSamePlane = [];
        return (geometry) => {
            const getPlanefromVertices = (vertexIndex0, vertexIndex1, vertexIndex2, plane) => {
                this.getVertex(geometry, vertexIndex0, vecA);
                this.getVertex(geometry, vertexIndex1, vecB);
                this.getVertex(geometry, vertexIndex2, vecC);
                plane.setFromCoplanarPoints(vecA, vecB, vecC);
            };
            const addToVerticesIndexesOnSamePlane = (vertexIndex0, vertexIndex1, vertexIndex2) => {
                getPlanefromVertices(vertexIndex0, vertexIndex1, vertexIndex2, plane1);
                const found = verticesIndexesOnSamePlane.find(indexes => {
                    getPlanefromVertices(indexes[0], indexes[1], indexes[2], plane2);
                    if (Math.abs(plane1.constant - plane2.constant) < 0.001 && plane1.normal.normalize().dot(plane2.normal.normalize()) > 0.999) {
                        indexes.push(vertexIndex0);
                        indexes.push(vertexIndex1);
                        indexes.push(vertexIndex2);
                        return true;
                    }
                });
                if (!found) {
                    verticesIndexesOnSamePlane.push([vertexIndex0, vertexIndex1, vertexIndex2]);
                }
            };
            const startTime = performance.now();
            verticesIndexesOnSamePlane.length = 0;
            const isBrepGeometry = geometry instanceof BRep || geometry instanceof BRepWithNormal || geometry instanceof BRepWithUV;
            const length = isBrepGeometry ? geometry.outerWiresLength() : geometry.indicesLength();
            // Handle the case that multiple triangle brep faces are on the same plane,
            // which may happen when converting from dwg to trimbim format
            if (isBrepGeometry) {
                for (let i = 0; i < length; i++) {
                    geometry.outerWires(i, outerWire);
                    const indicesLength = outerWire.vertexIndicesLength();
                    if (indicesLength !== 3)
                        continue;
                    const vertexIndex0 = outerWire.vertexIndices(0);
                    const vertexIndex1 = outerWire.vertexIndices(1);
                    const vertexIndex2 = outerWire.vertexIndices(2);
                    if (!verticesIndexesOnSamePlane.length) {
                        verticesIndexesOnSamePlane[0] = [vertexIndex0, vertexIndex1, vertexIndex2];
                    }
                    else {
                        addToVerticesIndexesOnSamePlane(vertexIndex0, vertexIndex1, vertexIndex2);
                    }
                    if (performance.now() - startTime > 150)
                        break;
                }
            }
            else {
                for (let i = 0; i < length; i += 3) {
                    if (!verticesIndexesOnSamePlane.length) {
                        verticesIndexesOnSamePlane[0] = [i, i + 1, i + 2];
                    }
                    else {
                        addToVerticesIndexesOnSamePlane(i, i + 1, i + 2);
                    }
                    if (performance.now() - startTime > 150)
                        break;
                }
            }
            return verticesIndexesOnSamePlane;
        };
    })();
}
//# sourceMappingURL=CenterPickableGeometryBuilder.js.map