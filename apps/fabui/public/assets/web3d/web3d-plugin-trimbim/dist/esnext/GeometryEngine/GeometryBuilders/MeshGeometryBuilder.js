import { normalLength } from "./GeometryBuilder.js";
import { Line3, Triangle, Vector3 } from "three";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { IndexedVertex, IndexedVertex8, TexturedTriangleMesh, TexturedTriangleMesh8, TriangleMesh, TriangleMesh8, UV, Vec3f } from "../../TrimBim_generated/index.js";
import { TrimbimUtils } from "../TrimbimUtils.js";
import { CenterPickableGeometryBuilder } from "./CenterPickableGeometryBuilder.js";
export class MeshGeometryBuilder extends CenterPickableGeometryBuilder {
    geometryType = TrimbimGeometryType.TriangleMesh;
    snapGeometryType = 0 /* GeometryType.MESH */;
    lineLODType = 1 /* LineLODType.BoundingBoxGenerated */;
    triangleMeshes = this.geometry.triangleMeshes.bind(this.geometry);
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (!geometry.positions && buildIfEmpty) {
            const mesh = this.triangleMeshes(geometryIndex);
            this.build(mesh, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }
    createGeometryPrototypes() {
        const mesh = new TriangleMesh();
        for (let i = 0, l = this.geometry.triangleMeshesLength(); i < l; i++) {
            this.geometry.triangleMeshes(i, mesh);
            this.setGeometryPrototype(i, this.createGeometryPrototype(mesh));
        }
    }
    createGeometryPrototype(mesh) {
        const indicesLength = mesh.indicesLength();
        const verticesLength = mesh.verticesLength();
        if (mesh instanceof TriangleMesh || mesh instanceof TriangleMesh8) {
            return {
                objectType: 0 /* ObjectType.MESH */,
                indicesLength: indicesLength,
                positionsLength: verticesLength * 3,
                normalsLength: verticesLength * 3
            };
        }
        else if (mesh instanceof TexturedTriangleMesh ||
            mesh instanceof TexturedTriangleMesh8) {
            return {
                objectType: 0 /* ObjectType.MESH */,
                indicesLength: indicesLength,
                positionsLength: verticesLength * 3,
                normalsLength: verticesLength * 3,
                uvsLength: verticesLength * 2
            };
        }
    }
    /*
     * Build base meshes from meshes
     */
    build = (() => {
        const normalVec = new Vector3();
        const averagedNormal = new Vector3();
        return (mesh, bufferGeometry) => {
            const triangleNormals = this.getTriangleNormals(mesh);
            const trianglesForVerticesMap = this.getTrianglesForVertices(mesh);
            const pos = new Vec3f();
            const normal = new Vec3f();
            const vertex = createIndexedVertex(this.geometryType);
            const verticesLength = mesh.verticesLength();
            const indices = mesh.indicesArray();
            const vertices = new Float32Array(mesh.verticesLength() * 3);
            const normals = new Int16Array(mesh.verticesLength() * 3);
            for (let i = 0; i < verticesLength; i++) {
                mesh.vertices(i, vertex);
                mesh.positions(vertex.positionIndex(), pos);
                mesh.normals(vertex.normalIndex(), normal);
                vertices[i * 3] = pos.x();
                vertices[i * 3 + 1] = pos.y();
                vertices[i * 3 + 2] = pos.z();
                normalVec.set(normal.x(), normal.y(), normal.z());
                this.getVertexAveragedNormal(vertex.positionIndex(), normalVec, triangleNormals, trianglesForVerticesMap, averagedNormal);
                normals[i * 3] = averagedNormal.x;
                normals[i * 3 + 1] = averagedNormal.y;
                normals[i * 3 + 2] = averagedNormal.z;
            }
            bufferGeometry.indices = indices;
            bufferGeometry.positions = vertices;
            bufferGeometry.normals = normals;
            bufferGeometry.uvs = new Float32Array(0);
        };
    })();
    buildTexured = (() => {
        const normalVec = new Vector3();
        const averagedNormal = new Vector3();
        return (mesh, type, bufferGeometry) => {
            const triangleNormals = this.getTriangleNormals(mesh);
            const trianglesForVerticesMap = this.getTrianglesForVertices(mesh);
            const pos = new Vec3f();
            const normal = new Vec3f();
            const n = new Vector3();
            const uv = new UV();
            const vertex = createIndexedVertex(type);
            const verticesLength = mesh.verticesLength();
            const indices = mesh.indicesArray();
            const vertices = new Float32Array(mesh.verticesLength() * 3);
            const normals = new Int16Array(mesh.verticesLength() * 3);
            const uvs = new Float32Array(mesh.verticesLength() * 2);
            for (let i = 0; i < verticesLength; i++) {
                mesh.vertices(i, vertex);
                mesh.positions(vertex.positionIndex(), pos);
                mesh.normals(vertex.normalIndex(), normal);
                mesh.uvs(vertex.positionIndex(), uv);
                vertices[i * 3] = pos.x();
                vertices[i * 3 + 1] = pos.y();
                vertices[i * 3 + 2] = pos.z();
                normalVec.set(normal.x(), normal.y(), normal.z());
                this.getVertexAveragedNormal(vertex.positionIndex(), normalVec, triangleNormals, trianglesForVerticesMap, averagedNormal);
                normals[i * 3] = averagedNormal.x;
                normals[i * 3 + 1] = averagedNormal.y;
                normals[i * 3 + 2] = averagedNormal.z;
                uvs[i * 2] = uv.u();
                uvs[i * 2 + 1] = uv.v();
            }
            bufferGeometry.indices = indices;
            bufferGeometry.positions = vertices;
            bufferGeometry.normals = normals;
            bufferGeometry.uvs = uvs;
        };
    })();
    getVertex = (() => {
        const pos = new Vec3f();
        let vertex;
        return (mesh, i, out) => {
            const index = mesh.indices(i);
            if (!vertex)
                vertex = createIndexedVertex(this.geometryType);
            mesh.vertices(index, vertex);
            mesh.positions(vertex.positionIndex(), pos);
            out.set(pos.x(), pos.y(), pos.z());
        };
    })();
    getVertexAveragedNormal = (() => {
        const normal = new Vector3();
        return (positionIndex, vertexNormal, triangleNormals, trianglesForVertices, averagedNormal) => {
            const trianglesForVertex = trianglesForVertices.get(positionIndex);
            if (!trianglesForVertex || !trianglesForVertex.length)
                averagedNormal.set(1, 0, 0);
            else {
                averagedNormal.copy(vertexNormal);
                if (trianglesForVertex.length > 1 && this.trimbimSettings.surfaceSmoothing) {
                    for (const tIndex of trianglesForVertex) {
                        normal.fromArray(triangleNormals, tIndex * 3);
                        const dotProduct = vertexNormal.dot(normal);
                        if (dotProduct > this.surfaceSmoothAngle) {
                            averagedNormal.add(normal);
                        }
                    }
                }
            }
            averagedNormal.normalize().multiplyScalar(normalLength);
            return averagedNormal;
        };
    })();
    getTriangleNormals = (() => {
        const triangleNormals = [];
        const vecA = new Vector3();
        const vecB = new Vector3();
        const vecC = new Vector3();
        const ab = new Vector3();
        const cb = new Vector3();
        return (mesh) => {
            triangleNormals.length = 0;
            for (let i = 0, l = mesh.indicesLength(); i < l; i += 3) {
                this.getVertex(mesh, i, vecA);
                this.getVertex(mesh, i + 1, vecB);
                this.getVertex(mesh, i + 2, vecC);
                cb.subVectors(vecC, vecB);
                ab.subVectors(vecA, vecB);
                cb.cross(ab).normalize();
                triangleNormals.push(cb.x, cb.y, cb.z);
            }
            return triangleNormals;
        };
    })();
    getTrianglesForVertices = (() => {
        let vertex;
        const trianglesForVerticesMap = new Map();
        return (mesh) => {
            trianglesForVerticesMap.clear();
            for (let i = 0, l = mesh.indicesLength(); i < l; i++) {
                const index = mesh.indices(i);
                if (!vertex)
                    vertex = createIndexedVertex(this.geometryType);
                mesh.vertices(index, vertex);
                const triangleIndex = Math.floor(i / 3);
                trianglesForVerticesMap.has(vertex.positionIndex())
                    ? trianglesForVerticesMap.get(vertex.positionIndex()).push(triangleIndex)
                    : trianglesForVerticesMap.set(vertex.positionIndex(), [triangleIndex]);
            }
            return trianglesForVerticesMap;
        };
    })();
    pick(geometryIndex, ray, frustum) {
        return this.pickFace(geometryIndex, ray);
    }
    pickFace = (() => {
        const vecA = new Vector3();
        const vecB = new Vector3();
        const vecC = new Vector3();
        const triangle = new Triangle();
        const target = new Vector3();
        return (meshIndex, ray) => {
            const mesh = getMesh(meshIndex, this.geometryType, this.geometry);
            const indicesLength = mesh.indicesLength();
            const result = [];
            for (let i = 0; i < indicesLength; i += 3) {
                this.getVertex(mesh, i, vecA);
                this.getVertex(mesh, i + 1, vecB);
                this.getVertex(mesh, i + 2, vecC);
                if (ray.intersectTriangle(vecA, vecB, vecC, false, target)) {
                    triangle.set(vecA, vecB, vecC);
                    result.push({
                        point: target.clone(),
                        normal: triangle.getNormal(new Vector3())
                    });
                }
            }
            return result;
        };
    })();
    pickClipPlaneSectionLine = (() => {
        const vecA = new Vector3();
        const vecB = new Vector3();
        const vecC = new Vector3();
        const point = new Vector3();
        const line = new Line3();
        const intersectPoints = [];
        return (geometryIndex, ray, frustum, clipPlanes) => {
            const mesh = getMesh(geometryIndex, this.geometryType, this.geometry);
            const indicesLength = mesh.indicesLength();
            const hits = [];
            const addIntersectLineSegment = (v1, v2, clipPlane) => {
                line.set(v1, v2);
                if (clipPlane.intersectsLine(line)) {
                    clipPlane.intersectLine(line, point);
                    if (!intersectPoints.some(p => p.equals(point)))
                        intersectPoints.push(point.clone());
                }
                if (intersectPoints.length === 2) {
                    ray.distanceSqToSegment(intersectPoints[0], intersectPoints[1], undefined, point);
                    if (frustum.containsPoint(point)) {
                        hits.push({ point: point.clone(), snapLineStart: intersectPoints[0].clone(), snapLineEnd: intersectPoints[1].clone() });
                    }
                }
            };
            for (let i = 0; i < indicesLength; i += 3) {
                this.getVertex(mesh, i, vecA);
                this.getVertex(mesh, i + 1, vecB);
                this.getVertex(mesh, i + 2, vecC);
                for (const clipPlane of clipPlanes) {
                    intersectPoints.length = 0;
                    addIntersectLineSegment(vecA, vecB, clipPlane);
                    addIntersectLineSegment(vecA, vecC, clipPlane);
                    addIntersectLineSegment(vecB, vecC, clipPlane);
                }
            }
            return hits;
        };
    })();
    pickClipPlaneSectionPoint = (() => {
        const vecA = new Vector3();
        const vecB = new Vector3();
        const vecC = new Vector3();
        const point = new Vector3();
        const line = new Line3();
        const intersectPoints = [];
        return (geometryIndex, frustum, clipPlanes) => {
            const hits = [];
            const mesh = getMesh(geometryIndex, this.geometryType, this.geometry);
            const indicesLength = mesh.indicesLength();
            intersectPoints.length = 0;
            const addIntersectPoint = (v1, v2, clipPlane) => {
                line.set(v1, v2);
                if (clipPlane.intersectsLine(line)) {
                    clipPlane.intersectLine(line, point);
                    if (!intersectPoints.some(p => p.equals(point)))
                        intersectPoints.push(point.clone());
                }
            };
            for (let i = 0; i < indicesLength; i += 3) {
                this.getVertex(mesh, i, vecA);
                this.getVertex(mesh, i + 1, vecB);
                this.getVertex(mesh, i + 2, vecC);
                for (const clipPlane of clipPlanes) {
                    addIntersectPoint(vecA, vecB, clipPlane);
                    addIntersectPoint(vecA, vecC, clipPlane);
                    addIntersectPoint(vecB, vecC, clipPlane);
                }
            }
            intersectPoints.forEach((p) => { if (frustum.containsPoint(p))
                hits.push({ point: p.clone() }); });
            return hits;
        };
    })();
    pickLine = (() => {
        const vecA = new Vector3();
        const vecB = new Vector3();
        const vecC = new Vector3();
        const nA = new Vector3();
        const nB = new Vector3();
        const point = new Vector3();
        let vertex;
        let triangleNormals;
        let trianglesForVerticesMap;
        return (meshIndex, ray, frustum) => {
            const mesh = getMesh(meshIndex, this.geometryType, this.geometry);
            triangleNormals = this.getTriangleNormals(mesh);
            trianglesForVerticesMap = this.getTrianglesForVertices(mesh);
            const indicesLength = mesh.indicesLength();
            const result = [];
            const addPoint = (v1, v2, normal) => {
                result.push({ point: point.clone(), normal: normal.clone(), snapLineStart: v1.clone(), snapLineEnd: v2.clone() });
            };
            const getPositionIndex = (mesh, counter) => {
                const index = mesh.indices(counter);
                if (!vertex)
                    vertex = createIndexedVertex(this.geometryType);
                mesh.vertices(index, vertex);
                return vertex.positionIndex();
            };
            for (let i = 0; i < indicesLength; i += 3) {
                this.getVertex(mesh, i, vecA);
                this.getVertex(mesh, i + 1, vecB);
                this.getVertex(mesh, i + 2, vecC);
                const positionIndexA = getPositionIndex(mesh, i);
                const positionIndexB = getPositionIndex(mesh, i + 1);
                const positionIndexC = getPositionIndex(mesh, i + 2);
                const trianglesForVertexA = trianglesForVerticesMap.get(positionIndexA);
                const trianglesForVertexB = trianglesForVerticesMap.get(positionIndexB);
                const trianglesForVertexC = trianglesForVerticesMap.get(positionIndexC);
                ray.distanceSqToSegment(vecA, vecB, undefined, point);
                if (frustum.containsPoint(point)) {
                    const triangleForVerticesAB = trianglesForVertexA.filter(t => trianglesForVertexB.indexOf(t) !== -1).filter(t => (t * 3) !== i);
                    nA.fromArray(triangleNormals, triangleForVerticesAB[0] * 3);
                    nB.fromArray(triangleNormals, i);
                    if (!triangleForVerticesAB.length || (triangleForVerticesAB.length &&
                        (!this.trimbimSettings.surfaceSmoothing || nA.dot(nB) < this.surfaceSmoothAngle))) {
                        addPoint(vecA, vecB, nB);
                    }
                }
                ray.distanceSqToSegment(vecA, vecC, undefined, point);
                if (frustum.containsPoint(point)) {
                    const triangleForVerticesAC = trianglesForVertexA.filter(t => trianglesForVertexC.indexOf(t) !== -1).filter(t => (t * 3) !== i);
                    nA.fromArray(triangleNormals, triangleForVerticesAC[0] * 3);
                    nB.fromArray(triangleNormals, i);
                    if (!triangleForVerticesAC.length || (triangleForVerticesAC.length &&
                        (!this.trimbimSettings.surfaceSmoothing || nA.dot(nB) < this.surfaceSmoothAngle))) {
                        addPoint(vecA, vecC, nB);
                    }
                }
                ray.distanceSqToSegment(vecB, vecC, undefined, point);
                if (frustum.containsPoint(point)) {
                    const triangleForVerticesBC = trianglesForVertexB.filter(t => trianglesForVertexC.indexOf(t) !== -1).filter(t => (t * 3) !== i);
                    nA.fromArray(triangleNormals, triangleForVerticesBC[0] * 3);
                    nB.fromArray(triangleNormals, i);
                    if (!triangleForVerticesBC.length || (triangleForVerticesBC.length &&
                        (!this.trimbimSettings.surfaceSmoothing || nA.dot(nB) < this.surfaceSmoothAngle))) {
                        addPoint(vecB, vecC, nB);
                    }
                }
            }
            return result;
        };
    })();
    pickPoint = (() => {
        const pos = new Vec3f();
        const position = new Vector3();
        return (meshIndex, ray, frustum) => {
            const vertex = createIndexedVertex(this.geometryType);
            const mesh = getMesh(meshIndex, this.geometryType, this.geometry);
            const result = [];
            for (let i = 0; i < mesh.verticesLength(); i++) {
                mesh.vertices(i, vertex);
                mesh.positions(vertex.positionIndex(), pos);
                position.set(pos.x(), pos.y(), pos.z());
                if (frustum.containsPoint(position))
                    result.push({ point: position.clone() });
            }
            return result;
        };
    })();
    pickCenterPoint = (() => {
        const faceCenter = new Vector3();
        const vec = new Vector3();
        const hitPoints = [];
        return (meshIndex, ray, frustum) => {
            hitPoints.length = 0;
            const mesh = getMesh(meshIndex, this.geometryType, this.geometry);
            const addToHitPoints = (center, indexArray) => {
                if (center && frustum.containsPoint(center)) {
                    if (this.isFaceCenterPickable(mesh, meshIndex, center, indexArray, undefined))
                        hitPoints.push({ point: center.clone(), snapType: 4 /* SnapType.CENTER_POINT */ });
                }
            };
            this.findCenterOnTriangulatedSurface(mesh, addToHitPoints);
            return hitPoints;
        };
    })();
    // TODO: Intersect TrimBIM definitions directly, to work even when geometry was not cached?
    intersectCapsule(geometryIndex, capsule, intersection) {
        const cached = this.getCachedGeometry(geometryIndex);
        if (!cached)
            return false;
        return TrimbimUtils.meshCapsuleIntersect(cached, capsule, intersection);
    }
}
function createIndexedVertex(type) {
    if (type === TrimbimGeometryType.TriangleMesh8 || type === TrimbimGeometryType.TexturedTriangleMesh8) {
        return new IndexedVertex8();
    }
    else if (type === TrimbimGeometryType.TriangleMesh || type === TrimbimGeometryType.TexturedTriangleMesh) {
        return new IndexedVertex();
    }
    else {
        throw new Error("Unkown index type for mesh");
    }
}
export function getMesh(idx, type, geometry) {
    if (type === TrimbimGeometryType.TriangleMesh8) {
        return geometry.triangleMeshes8(idx);
    }
    else if (type === TrimbimGeometryType.TriangleMesh) {
        return geometry.triangleMeshes(idx);
    }
    else if (type === TrimbimGeometryType.TexturedTriangleMesh8) {
        return geometry.texturedTriangleMeshes8(idx);
    }
    else if (type === TrimbimGeometryType.TexturedTriangleMesh) {
        return geometry.texturedTriangleMeshes(idx);
    }
    else {
        throw new Error(`Unknown Mesh type: ${type}`);
    }
}
export class Mesh8GeometryBuilder extends MeshGeometryBuilder {
    geometryType = TrimbimGeometryType.TriangleMesh8;
    constructor(modelId, geometry) {
        super(modelId, geometry);
        this.triangleMeshes = geometry.triangleMeshes8.bind(geometry);
        this.createGeometryPrototypes();
    }
    createGeometryPrototypes() {
        const mesh = new TriangleMesh8();
        for (let i = 0, l = this.geometry.triangleMeshes8Length(); i < l; i++) {
            this.geometry.triangleMeshes8(i, mesh);
            this.setGeometryPrototype(i, this.createGeometryPrototype(mesh));
        }
    }
}
export class MeshTexturedGeometryBuilder extends MeshGeometryBuilder {
    geometryType = TrimbimGeometryType.TexturedTriangleMesh;
    constructor(modelId, geometry) {
        super(modelId, geometry);
        this.triangleMeshes = geometry.texturedTriangleMeshes.bind(geometry);
        this.createGeometryPrototypes();
    }
    createGeometryPrototypes() {
        const mesh = new TexturedTriangleMesh();
        for (let i = 0, l = this.geometry.texturedTriangleMeshesLength(); i < l; i++) {
            this.geometry.texturedTriangleMeshes(i, mesh);
            this.setGeometryPrototype(i, this.createGeometryPrototype(mesh));
        }
    }
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (!geometry.positions && buildIfEmpty) {
            const mesh = this.triangleMeshes(geometryIndex);
            this.buildTexured(mesh, this.geometryType, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }
}
export class Mesh8TexturedGeometryBuilder extends MeshGeometryBuilder {
    geometryType = TrimbimGeometryType.TexturedTriangleMesh8;
    constructor(modelId, geometry) {
        super(modelId, geometry);
        this.triangleMeshes = geometry.texturedTriangleMeshes8.bind(geometry);
        this.createGeometryPrototypes();
    }
    createGeometryPrototypes() {
        const mesh = new TexturedTriangleMesh8();
        for (let i = 0, l = this.geometry.texturedTriangleMeshes8Length(); i < l; i++) {
            this.geometry.texturedTriangleMeshes8(i, mesh);
            this.setGeometryPrototype(i, this.createGeometryPrototype(mesh));
        }
    }
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (!geometry.positions && buildIfEmpty) {
            const mesh = this.triangleMeshes(geometryIndex);
            this.buildTexured(mesh, this.geometryType, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }
}
//# sourceMappingURL=MeshGeometryBuilder.js.map