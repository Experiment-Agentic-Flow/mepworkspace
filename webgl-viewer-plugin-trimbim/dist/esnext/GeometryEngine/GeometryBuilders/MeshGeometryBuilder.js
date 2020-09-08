import { GeometryBuilder } from "./GeometryBuilder";
import { Trimble } from "../../TrimBim_generated";
var Fbs = Trimble.Technology.TrimBim.Fbs;
import { Vector3, Triangle } from "../ThreeMath";
import { TrimbimGeometryType } from "../../interfaces";
export class MeshGeometryBuilder extends GeometryBuilder {
    constructor(geometry) {
        super(geometry);
        this.geometryType = TrimbimGeometryType.TriangleMesh;
        this.producedType = 0 /* MESH */;
        this.triangleMeshes = this.geometry.triangleMeshes.bind(this.geometry);
        this.getVertex = (() => {
            const pos = new Fbs.Vec3f();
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
        this.pickSurface = (() => {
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
        this.pickEdge = (() => {
            const vecA = new Vector3();
            const vecB = new Vector3();
            const vecC = new Vector3();
            const point = new Vector3();
            return (meshIndex, ray, frustum) => {
                const mesh = getMesh(meshIndex, this.geometryType, this.geometry);
                const indicesLength = mesh.indicesLength();
                const result = [];
                const addPoint = (v1, v2) => {
                    if (frustum.containsPoint(point))
                        result.push({ point: point.clone(), normal: v1.clone().sub(v2).normalize() });
                };
                for (let i = 0; i < indicesLength; i += 3) {
                    this.getVertex(mesh, this.geometryType, i, vecA);
                    this.getVertex(mesh, this.geometryType, i + 1, vecB);
                    this.getVertex(mesh, this.geometryType, i + 2, vecC);
                    ray.distanceSqToSegment(vecA, vecB, undefined, point);
                    addPoint(vecA, vecB);
                    ray.distanceSqToSegment(vecA, vecC, undefined, point);
                    addPoint(vecA, vecC);
                    ray.distanceSqToSegment(vecB, vecC, undefined, point);
                    addPoint(vecB, vecC);
                }
                return result;
            };
        })();
        this.pickPoint = (() => {
            const pos = new Fbs.Vec3f();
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
        this.prepareModelTypes();
    }
    getGeometryContainer(geometryIndex, buildIfEmpty = true) {
        const geometry = this.buffers[geometryIndex];
        if (!geometry.vertices && buildIfEmpty) {
            const mesh = this.triangleMeshes(geometryIndex);
            this.buffers[geometryIndex] = this.build(mesh, geometry);
        }
        return { geometry: geometry, producedType: this.producedType };
    }
    prepareModelTypes() {
        for (let i = 0, l = this.geometry.triangleMeshesLength(); i < l; i++) {
            const mesh = this.geometry.triangleMeshes(i);
            this.buffers.push(this.calculateBufferSizes(mesh));
        }
    }
    calculateBufferSizes(mesh) {
        const indicesLength = mesh.indicesLength();
        if (indicesLength > 65535) {
            throw new Error("Indices buffer larger than 65535");
        }
        if (mesh instanceof Fbs.TriangleMesh || mesh instanceof Fbs.TriangleMesh8) {
            return {
                indicesLength: indicesLength,
                verticesLength: mesh.verticesLength() * 3,
                normalsLength: mesh.verticesLength() * 3,
                uvsLength: 0,
                pointSizesLength: 0,
            };
        }
        else if (mesh instanceof Fbs.TexturedTriangleMesh ||
            mesh instanceof Fbs.TexturedTriangleMesh8) {
            return {
                indicesLength: indicesLength,
                verticesLength: mesh.verticesLength() * 3,
                normalsLength: mesh.verticesLength() * 3,
                uvsLength: indicesLength * 2,
                pointSizesLength: 0
            };
        }
    }
    /*
     * Build base meshes from meshes
     */
    build(mesh, bufferGeometry) {
        const pos = new Fbs.Vec3f();
        const normal = new Fbs.Vec3f();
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
            normals[i * 3] = normal.x() * 32767;
            normals[i * 3 + 1] = normal.y() * 32767;
            normals[i * 3 + 2] = normal.z() * 32767;
        }
        bufferGeometry.indices = indices;
        bufferGeometry.vertices = vertices;
        bufferGeometry.normals = normals;
        bufferGeometry.uvs = new Float32Array(0);
        return bufferGeometry;
    }
    buildTexured(mesh, type, bufferGeometry) {
        const pos = new Fbs.Vec3f();
        const normal = new Fbs.Vec3f();
        const uv = new Fbs.UV();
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
            normals[i * 3] = normal.x() * 32767;
            normals[i * 3 + 1] = normal.y() * 32767;
            normals[i * 3 + 2] = normal.z() * 32767;
            uvs[i * 2] = uv.u();
            uvs[i * 2 + 1] = uv.v();
        }
        bufferGeometry.indices = indices;
        bufferGeometry.vertices = vertices;
        bufferGeometry.normals = normals;
        bufferGeometry.uvs = uvs;
        return bufferGeometry;
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickSurface(geometryIndex, ray);
    }
}
function createIndexedVertex(type) {
    if (type === TrimbimGeometryType.TriangleMesh8 || type === TrimbimGeometryType.TexturedTriangleMesh8) {
        return new Fbs.IndexedVertex8();
    }
    else if (type === TrimbimGeometryType.TriangleMesh || type === TrimbimGeometryType.TexturedTriangleMesh) {
        return new Fbs.IndexedVertex();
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
    constructor(geometry) {
        super(geometry);
        this.geometryType = TrimbimGeometryType.TriangleMesh8;
        this.triangleMeshes = geometry.triangleMeshes8.bind(geometry);
        this.prepareModelTypes();
    }
    prepareModelTypes() {
        for (let i = 0, l = this.geometry.triangleMeshes8Length(); i < l; i++) {
            const mesh = this.geometry.triangleMeshes8(i);
            this.buffers.push(this.calculateBufferSizes(mesh));
        }
    }
}
export class MeshTexturedGeometryBuilder extends MeshGeometryBuilder {
    constructor(geometry) {
        super(geometry);
        this.geometryType = TrimbimGeometryType.TexturedTriangleMesh;
        this.producedType = 0 /* MESH */;
        this.triangleMeshes = geometry.texturedTriangleMeshes.bind(geometry);
        this.prepareModelTypes();
    }
    prepareModelTypes() {
        for (let i = 0, l = this.geometry.texturedTriangleMeshesLength(); i < l; i++) {
            const mesh = this.geometry.texturedTriangleMeshes(i);
            this.buffers.push(this.calculateBufferSizes(mesh));
        }
    }
    getGeometryContainer(geometryIndex, buildIfEmpty = true) {
        const geometry = this.buffers[geometryIndex];
        if (!geometry.vertices && buildIfEmpty) {
            const mesh = this.triangleMeshes(geometryIndex);
            this.buffers[geometryIndex] = this.buildTexured(mesh, this.geometryType, geometry);
        }
        return { geometry: geometry, producedType: this.producedType };
    }
}
export class Mesh8TexturedGeometryBuilder extends MeshGeometryBuilder {
    constructor(geometry) {
        super(geometry);
        this.geometryType = TrimbimGeometryType.TexturedTriangleMesh8;
        this.producedType = 0 /* MESH */;
        this.triangleMeshes = geometry.texturedTriangleMeshes8.bind(geometry);
        this.prepareModelTypes();
    }
    prepareModelTypes() {
        for (let i = 0, l = this.geometry.texturedTriangleMeshes8Length(); i < l; i++) {
            const mesh = this.geometry.texturedTriangleMeshes8(i);
            this.buffers.push(this.calculateBufferSizes(mesh));
        }
    }
    getGeometryContainer(geometryIndex, buildIfEmpty = true) {
        let object = this.buffers[geometryIndex];
        if (!object.vertices && buildIfEmpty) {
            const mesh = this.triangleMeshes(geometryIndex);
            this.buffers[geometryIndex] = this.buildTexured(mesh, this.geometryType, object);
        }
        return { geometry: object, producedType: this.producedType };
    }
}
//# sourceMappingURL=MeshGeometryBuilder.js.map