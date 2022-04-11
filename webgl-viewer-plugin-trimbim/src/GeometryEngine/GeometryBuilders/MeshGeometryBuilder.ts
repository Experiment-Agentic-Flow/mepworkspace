import {GeometryBuilder, GeometryData, GeometryDataPrototype, normalLength} from "./GeometryBuilder";
import {Frustum, Plane, Ray, Triangle, Vector3} from "three";
import {ObjectType} from "../../Model/ModelBuilderTypes";
import {HitPoint} from "../HitPoint";
import {TrimbimGeometryType} from "../../common";
import {GeometryType} from "@technology/webgl-viewer/dist/esnext/common";
import {
    IndexedVertex, IndexedVertex8, ModelGeometry,
    TexturedTriangleMesh,
    TexturedTriangleMesh8,
    TriangleMesh,
    TriangleMesh8,
    UV,
    Vec3f
} from "../../TrimBim_generated";

export class MeshGeometryBuilder extends GeometryBuilder {
    override geometryType = TrimbimGeometryType.TriangleMesh;
    override readonly snapGeometryType = GeometryType.MESH;

    triangleMeshes: (n: number) => TriangleMesh | TriangleMesh8 | TexturedTriangleMesh | TexturedTriangleMesh8 = this.geometry.triangleMeshes.bind(this.geometry);

    public getGeometries(geometryIndex: number, buildIfEmpty: boolean = true): GeometryData {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (!geometry.positions && buildIfEmpty) {
            const mesh = this.triangleMeshes(geometryIndex);
            this.build(mesh, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }

    createGeometryPrototypes(): void {
        this.initGeometryCache(this.geometry.triangleMeshesLength());
        const mesh = new TriangleMesh();
        for (let i = 0, l = this.geometry.triangleMeshesLength(); i < l; i++) {
            this.geometry.triangleMeshes(i, mesh);
            this.setGeometryPrototype(i, this.createGeometryPrototype(mesh));
        }
    }

    createGeometryPrototype(
        mesh:
            | TriangleMesh
            | TriangleMesh8
            | TexturedTriangleMesh
            | TexturedTriangleMesh8
    ): GeometryDataPrototype {
        const indicesLength = mesh.indicesLength();
        const verticesLength = mesh.verticesLength();

        if (mesh instanceof TriangleMesh || mesh instanceof TriangleMesh8) {
            return {
                objectType: ObjectType.MESH,
                indicesLength: indicesLength,
                positionsLength: verticesLength * 3,
                normalsLength: verticesLength * 3
            };
        } else if (
            mesh instanceof TexturedTriangleMesh ||
            mesh instanceof TexturedTriangleMesh8
        ) {
            return {
                objectType: ObjectType.MESH,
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
    build(
        mesh:
            TriangleMesh
            | TriangleMesh8,
        bufferGeometry: GeometryData
    ): void {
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

    buildTexured(
        mesh: TexturedTriangleMesh | TexturedTriangleMesh8,
        type: TrimbimGeometryType,
        bufferGeometry: GeometryData
    ): void {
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

    getVertex = (() => {
        const pos = new Vec3f();
        let vertex: IndexedVertex;

        return (mesh: TexturedTriangleMesh | TexturedTriangleMesh8 | TriangleMesh | TriangleMesh8, type: TrimbimGeometryType, i: number, out: Vector3): void => {
            const index = mesh.indices(i);
            if (!vertex) vertex = createIndexedVertex(type);
            mesh.vertices(index, vertex);
            mesh.positions(vertex.positionIndex(), pos);
            out.set(pos.x(), pos.y(), pos.z());
        };
    })();

    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return this.pickFace(geometryIndex, ray);
    }

    pickFace = (() => {
        const vecA = new Vector3();
        const vecB = new Vector3();
        const vecC = new Vector3();
        const triangle = new Triangle();

        const target = new Vector3();

        return (meshIndex: number, ray: Ray): HitPoint[] => {
            const mesh = getMesh(meshIndex, this.geometryType, this.geometry);
            const indicesLength = mesh.indicesLength();
            const result: HitPoint[] = [];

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

    pickLine = (() => {
        const vecA = new Vector3();
        const vecB = new Vector3();
        const vecC = new Vector3();
        const point = new Vector3();
        const plane = new Plane();

        return (meshIndex: number, ray: Ray, frustum: Frustum): HitPoint[] => {
            const mesh = getMesh(meshIndex, this.geometryType, this.geometry);
            const indicesLength = mesh.indicesLength();

            const result: HitPoint[] = [];

            const addPoint = (v1: Vector3, v2: Vector3, normal: Vector3): void => {
                if (frustum.containsPoint(point))
                    result.push({ point: point.clone(), normal: normal.clone(), snapLineStart: v1.clone(), snapLineEnd: v2.clone() })
            };

            for (let i = 0; i < indicesLength; i += 3) {
                this.getVertex(mesh, this.geometryType, i, vecA);
                this.getVertex(mesh, this.geometryType, i + 1, vecB);
                this.getVertex(mesh, this.geometryType, i + 2, vecC);
                plane.setFromCoplanarPoints(vecA, vecB, vecC);

                ray.distanceSqToSegment(vecA, vecB, undefined, point); addPoint(vecA, vecB, plane.normal);
                ray.distanceSqToSegment(vecA, vecC, undefined, point); addPoint(vecA, vecC, plane.normal);
                ray.distanceSqToSegment(vecB, vecC, undefined, point); addPoint(vecB, vecC, plane.normal);
            }

            return result;
        };
    })();

    pickPoint = (() => {
        const pos = new Vec3f();
        const position = new Vector3();

        return (meshIndex: number, ray: Ray, frustum: Frustum): HitPoint[] => {
            const vertex = createIndexedVertex(this.geometryType);
            const mesh = getMesh(meshIndex, this.geometryType, this.geometry);

            const result: HitPoint[] = [];
            for (let i = 0; i < mesh.verticesLength(); i++) {
                mesh.vertices(i, vertex);
                mesh.positions(vertex.positionIndex(), pos);
                position.set(pos.x(), pos.y(), pos.z());

                if (frustum.containsPoint(position))
                    result.push({ point: position.clone() })
            }

            return result;
        };
    })();
}

function createIndexedVertex(type: TrimbimGeometryType): IndexedVertex {
    if (type === TrimbimGeometryType.TriangleMesh8 || type === TrimbimGeometryType.TexturedTriangleMesh8) {
        return new IndexedVertex8();
    } else if (type === TrimbimGeometryType.TriangleMesh || type === TrimbimGeometryType.TexturedTriangleMesh) {
        return new IndexedVertex();
    } else {
        throw new Error("Unkown index type for mesh");
    }
}

export function getMesh(idx: number, type: TrimbimGeometryType, geometry: ModelGeometry): TexturedTriangleMesh | TexturedTriangleMesh8 | TriangleMesh | TriangleMesh8 {
    if (type === TrimbimGeometryType.TriangleMesh8) {
        return geometry.triangleMeshes8(idx);
    } else if (type === TrimbimGeometryType.TriangleMesh) {
        return geometry.triangleMeshes(idx);
    } else if (type === TrimbimGeometryType.TexturedTriangleMesh8) {
        return geometry.texturedTriangleMeshes8(idx);
    } else if (type === TrimbimGeometryType.TexturedTriangleMesh) {
        return geometry.texturedTriangleMeshes(idx);
    } else {
        throw new Error(`Unknown Mesh type: ${type}`);
    }
}

export class Mesh8GeometryBuilder extends MeshGeometryBuilder {
    override readonly geometryType = TrimbimGeometryType.TriangleMesh8;

    constructor(modelId: string, geometry: ModelGeometry) {
        super(modelId, geometry);
        this.triangleMeshes = geometry.triangleMeshes8.bind(geometry);
        this.createGeometryPrototypes();
    }

    override createGeometryPrototypes(): void {
        this.initGeometryCache(this.geometry.triangleMeshes8Length());
        const mesh = new TriangleMesh8();
        for (let i = 0, l = this.geometry.triangleMeshes8Length(); i < l; i++) {
            this.geometry.triangleMeshes8(i, mesh);
            this.setGeometryPrototype(i, this.createGeometryPrototype(mesh));
        }
    }
}

export class MeshTexturedGeometryBuilder extends MeshGeometryBuilder {
    override readonly geometryType = TrimbimGeometryType.TexturedTriangleMesh;

    constructor(modelId: string, geometry: ModelGeometry) {
        super(modelId, geometry);
        this.triangleMeshes = geometry.texturedTriangleMeshes.bind(geometry);
        this.createGeometryPrototypes();
    }

    override createGeometryPrototypes(): void {
        this.initGeometryCache(this.geometry.texturedTriangleMeshesLength());
        const mesh = new TexturedTriangleMesh();
        for (let i = 0, l = this.geometry.texturedTriangleMeshesLength(); i < l; i++) {
            this.geometry.texturedTriangleMeshes(i, mesh);
            this.setGeometryPrototype(i, this.createGeometryPrototype(mesh));
        }
    }

    override getGeometries(geometryIndex: number, buildIfEmpty: boolean = true): GeometryData {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (!geometry.positions && buildIfEmpty) {
            const mesh = this.triangleMeshes(geometryIndex) as TexturedTriangleMesh;
            this.buildTexured(mesh, this.geometryType, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }
}

export class Mesh8TexturedGeometryBuilder extends MeshGeometryBuilder {
    override readonly geometryType = TrimbimGeometryType.TexturedTriangleMesh8;

    constructor(modelId: string, geometry: ModelGeometry) {
        super(modelId, geometry);
        this.triangleMeshes = geometry.texturedTriangleMeshes8.bind(geometry);
        this.createGeometryPrototypes();
    }

    override createGeometryPrototypes(): void {
        this.initGeometryCache(this.geometry.texturedTriangleMeshes8Length());
        const mesh = new TexturedTriangleMesh8();
        for (let i = 0, l = this.geometry.texturedTriangleMeshes8Length(); i < l; i++) {
            this.geometry.texturedTriangleMeshes8(i, mesh);
            this.setGeometryPrototype(i, this.createGeometryPrototype(mesh));
        }
    }

    override getGeometries(geometryIndex: number, buildIfEmpty: boolean = true): GeometryData {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (!geometry.positions && buildIfEmpty) {
            const mesh = this.triangleMeshes(geometryIndex) as TexturedTriangleMesh8;
            this.buildTexured(mesh, this.geometryType, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }
}
