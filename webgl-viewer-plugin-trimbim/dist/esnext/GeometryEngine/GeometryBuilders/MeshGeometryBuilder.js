import { GeometryBuilder, normalLength } from "./GeometryBuilder";
import { Plane, Triangle, Vector3 } from "three";
import { TrimbimGeometryType } from "../../common";
import { IndexedVertex, IndexedVertex8, TexturedTriangleMesh, TexturedTriangleMesh8, TriangleMesh, TriangleMesh8, UV, Vec3f } from "../../TrimBim_generated";
export class MeshGeometryBuilder extends GeometryBuilder {
    constructor() {
        super(...arguments);
        this.geometryType = TrimbimGeometryType.TriangleMesh;
        this.snapGeometryType = 0 /* MESH */;
        this.triangleMeshes = this.geometry.triangleMeshes.bind(this.geometry);
        this.getVertex = (() => {
            const pos = new Vec3f();
            let vertex;
            return (mesh, type, i, out) => {
                const index = mesh.indices(i);
                if (!vertex)
                    vertex = createIndexedVertex(type);
                mesh.vertices(index, vertex);
                mesh.positions(vertex.positionIndex(), pos);
                out.set(pos.x(), pos.y(), pos.z());
            };
        })();
        this.pickFace = (() => {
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
                    this.getVertex(mesh, this.geometryType, i, vecA);
                    this.getVertex(mesh, this.geometryType, i + 1, vecB);
                    this.getVertex(mesh, this.geometryType, i + 2, vecC);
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
        this.pickLine = (() => {
            const vecA = new Vector3();
            const vecB = new Vector3();
            const vecC = new Vector3();
            const point = new Vector3();
            const plane = new Plane();
            return (meshIndex, ray, frustum) => {
                const mesh = getMesh(meshIndex, this.geometryType, this.geometry);
                const indicesLength = mesh.indicesLength();
                const result = [];
                const addPoint = (v1, v2, normal) => {
                    if (frustum.containsPoint(point))
                        result.push({ point: point.clone(), normal: normal.clone(), snapLineStart: v1.clone(), snapLineEnd: v2.clone() });
                };
                for (let i = 0; i < indicesLength; i += 3) {
                    this.getVertex(mesh, this.geometryType, i, vecA);
                    this.getVertex(mesh, this.geometryType, i + 1, vecB);
                    this.getVertex(mesh, this.geometryType, i + 2, vecC);
                    plane.setFromCoplanarPoints(vecA, vecB, vecC);
                    ray.distanceSqToSegment(vecA, vecB, undefined, point);
                    addPoint(vecA, vecB, plane.normal);
                    ray.distanceSqToSegment(vecA, vecC, undefined, point);
                    addPoint(vecA, vecC, plane.normal);
                    ray.distanceSqToSegment(vecB, vecC, undefined, point);
                    addPoint(vecB, vecC, plane.normal);
                }
                return result;
            };
        })();
        this.pickPoint = (() => {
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
    }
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
        this.initGeometryCache(this.geometry.triangleMeshesLength());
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
                objectType: 0 /* MESH */,
                indicesLength: indicesLength,
                positionsLength: verticesLength * 3,
                normalsLength: verticesLength * 3
            };
        }
        else if (mesh instanceof TexturedTriangleMesh ||
            mesh instanceof TexturedTriangleMesh8) {
            return {
                objectType: 0 /* MESH */,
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
    build(mesh, bufferGeometry) {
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
            normals[i * 3] = normal.x() * normalLength;
            normals[i * 3 + 1] = normal.y() * normalLength;
            normals[i * 3 + 2] = normal.z() * normalLength;
        }
        bufferGeometry.indices = indices;
        bufferGeometry.positions = vertices;
        bufferGeometry.normals = normals;
        bufferGeometry.uvs = new Float32Array(0);
    }
    buildTexured(mesh, type, bufferGeometry) {
        const pos = new Vec3f();
        const normal = new Vec3f();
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
            normals[i * 3] = normal.x() * normalLength;
            normals[i * 3 + 1] = normal.y() * normalLength;
            normals[i * 3 + 2] = normal.z() * normalLength;
            uvs[i * 2] = uv.u();
            uvs[i * 2 + 1] = uv.v();
        }
        bufferGeometry.indices = indices;
        bufferGeometry.positions = vertices;
        bufferGeometry.normals = normals;
        bufferGeometry.uvs = uvs;
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickFace(geometryIndex, ray);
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
    constructor(modelId, geometry) {
        super(modelId, geometry);
        this.geometryType = TrimbimGeometryType.TriangleMesh8;
        this.triangleMeshes = geometry.triangleMeshes8.bind(geometry);
        this.createGeometryPrototypes();
    }
    createGeometryPrototypes() {
        this.initGeometryCache(this.geometry.triangleMeshes8Length());
        const mesh = new TriangleMesh8();
        for (let i = 0, l = this.geometry.triangleMeshes8Length(); i < l; i++) {
            this.geometry.triangleMeshes8(i, mesh);
            this.setGeometryPrototype(i, this.createGeometryPrototype(mesh));
        }
    }
}
export class MeshTexturedGeometryBuilder extends MeshGeometryBuilder {
    constructor(modelId, geometry) {
        super(modelId, geometry);
        this.geometryType = TrimbimGeometryType.TexturedTriangleMesh;
        this.triangleMeshes = geometry.texturedTriangleMeshes.bind(geometry);
        this.createGeometryPrototypes();
    }
    createGeometryPrototypes() {
        this.initGeometryCache(this.geometry.texturedTriangleMeshesLength());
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
    constructor(modelId, geometry) {
        super(modelId, geometry);
        this.geometryType = TrimbimGeometryType.TexturedTriangleMesh8;
        this.triangleMeshes = geometry.texturedTriangleMeshes8.bind(geometry);
        this.createGeometryPrototypes();
    }
    createGeometryPrototypes() {
        this.initGeometryCache(this.geometry.texturedTriangleMeshes8Length());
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