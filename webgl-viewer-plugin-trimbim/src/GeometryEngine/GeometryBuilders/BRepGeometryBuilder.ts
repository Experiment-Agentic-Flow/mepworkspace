import {GeometryBuilder, GeometryData, GeometryDataPrototype, normalLength} from "./GeometryBuilder";
import {HitPoint} from "../HitPoint";
import {Frustum, Plane, Ray, Triangle, Vector3} from "three";
import {ObjectType} from "../../Model/ModelBuilderTypes";
import {TrimbimGeometryType} from "../../common";
import {GeometryType} from "@technology/webgl-viewer/dist/esnext/common";
import {earcut} from "./earcut";
import {MAX_16BIT_SIZE} from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import {
    BRep,
    BRepWithNormal,
    BRepWithUV,
    InnerWire,
    OuterWire,
    PositionNormal,
    PositionUV,
    Vec3f
} from "../../TrimBim_generated";


interface BRepHole { vertices: number[]; uvs?: number[]; normals?: number[]; indices: number[]; }

interface ICounters {
    index_count: number;
    vertex_count: number;
    vertex_length: number;
    uv_length: number;
    normal_count: number;
    normal_length: number;
}

enum polyType {
    triangle = 3,
    rectangle = 4
}

abstract class AbstractBRepGeometryBuilder extends GeometryBuilder {
    abstract override geometryType: TrimbimGeometryType;
    override readonly snapGeometryType = GeometryType.MESH;

    protected abstract getBRep(idx: number): BRep | BRepWithUV | BRepWithNormal;

    abstract override createGeometryPrototypes(): void;

    private v0 = new Vector3();
    private v1 = new Vector3();
    private v2 = new Vector3();
    private n1 = new Vector3();

    getGeometries(geometryIndex: number, buildIfEmpty: boolean = true): GeometryData | GeometryData[] {
        const geometry = this.getCachedGeometry(geometryIndex);
        if ((Array.isArray(geometry) && !geometry[0].positions || !(geometry as GeometryData).positions) && buildIfEmpty) {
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
        let bufferGeometries: GeometryDataPrototype | GeometryDataPrototype[];

        const addGeometry = () => {
            const bufferGeometry: GeometryDataPrototype = {
                objectType: ObjectType.MESH,
                indicesLength: triangleCount * 3,
                positionsLength: (innerVertex_length + outerVertex_length) * 3,
                normalsLength: (innerVertex_length + outerVertex_length) * 3
            };
            if (this.geometryType === TrimbimGeometryType.BRepWithUV) {
                bufferGeometry.uvsLength = (innerVertex_length + outerVertex_length) * 2;
            }
            if (!bufferGeometries) bufferGeometries = bufferGeometry;
            else if (Array.isArray(bufferGeometries)) bufferGeometries.push(bufferGeometry);
            else bufferGeometries = [bufferGeometries, bufferGeometry];

            triangleCount = 0;
            innerVertex_length = 0;
            outerVertex_length = 0;
        };

        return (brep: BRep | BRepWithUV | BRepWithNormal): GeometryDataPrototype | GeometryDataPrototype[] => {
            innerVertex_length = 0;
            outerVertex_length = 0;
            triangleCount = 0;
            bufferGeometries = undefined;

            for (let i = 0, length = brep.innerWiresLength(); i < length; i++) {
                brep.innerWires(i, innerWire);
                if (innerVertex_length + innerWire.vertexIndicesLength() > MAX_16BIT_SIZE)
                    addGeometry();
                innerVertex_length += innerWire.vertexIndicesLength();
            }

            for (let outerWireIndex = 0, outerLength = brep.outerWiresLength(); outerWireIndex < outerLength; outerWireIndex++) {
                brep.outerWires(outerWireIndex, outerWire);
                const vertexIndicesLength = outerWire.vertexIndicesLength();
                if (innerVertex_length + outerVertex_length + vertexIndicesLength > MAX_16BIT_SIZE)
                    addGeometry();
                outerVertex_length += vertexIndicesLength;

                let innerWireFound = false;
                for (let innerWireIndex = 0; innerWireIndex < brep.innerWiresLength(); innerWireIndex++) {
                    brep.innerWires(innerWireIndex, innerWire);
                    if (innerWire.outerWire() === outerWireIndex) {
                        triangleCount += innerWire.vertexIndicesLength();
                        if (innerWireFound) triangleCount += 2;
                        innerWireFound = true;
                    }
                }

                if (innerWireFound) {
                    triangleCount += outerWire.vertexIndicesLength();
                } else {
                    if (outerWire.vertexIndicesLength() > 2)
                        triangleCount += outerWire.vertexIndicesLength() - 2;
                }
            }

            if (triangleCount > 0 || innerVertex_length > 0 || outerVertex_length > 0)
                addGeometry();

            const bg = bufferGeometries as GeometryDataPrototype;
            bufferGeometries = undefined;
            return bg;
        };
    })();

    private getVertexDataSize(geometryType: TrimbimGeometryType): number {
        if (geometryType === TrimbimGeometryType.BRepWithUV) {
            return 5;
        } else if (geometryType === TrimbimGeometryType.BRepWithNormals) {
            return 6;
        } else {
            return 3;
        }
    }

    private getBrepData(brep: BRep | BRepWithUV | BRepWithNormal, vertexDataSize: number): Float32Array {
        const brepOffset = brep.bb.__offset(brep.bb_pos, 8);
        return new Float32Array(
            brep.bb.bytes().buffer,
            brep.bb.__vector(brep.bb_pos + brepOffset),
            brep.verticesLength() * vertexDataSize
        );
    }

    build = (() => {
        const outerWire = new OuterWire();
        let bufferIndex = 0;
        let bufferGeometry: GeometryData;

        const counters = {
            vertex_count: 0,
            index_count: 0,
            vertex_length: 0,
            uv_length: 0,
            normal_length: 0,
            normal_count: 0
        };

        const nextBuffer = (bufferGeometries: GeometryData | GeometryData[]) => {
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

        return (brep: BRep | BRepWithUV | BRepWithNormal, bufferGeometries: GeometryData | GeometryData[]): void => {
            bufferIndex = 0;
            bufferGeometry = undefined;
            nextBuffer(bufferGeometries);

            const data = this.getBrepData(brep, this.getVertexDataSize(this.geometryType));
            const holes = this.buildHoles(brep);

            for (let i = 0, length = brep.outerWiresLength(); i < length; i++) {
                brep.outerWires(i, outerWire);
                const vertexIndices = outerWire.vertexIndicesArray();

                if (counters.vertex_length / 3 + outerWire.vertexIndicesLength() > MAX_16BIT_SIZE) {
                    if (this.geometryType !== TrimbimGeometryType.BRepWithNormals)
                        BRepGeometryBuilder.computeNormals(bufferGeometry);
                    nextBuffer(bufferGeometries);
                }

                if (
                    outerWire.vertexIndicesLength() === polyType.triangle &&
                    !holes.has(i)
                ) {
                    buildTriangle(vertexIndices, data, this.geometryType, bufferGeometry, counters);
                } else if (
                    outerWire.vertexIndicesLength() === polyType.rectangle &&
                    !holes.has(i)
                ) {
                    buildQuad(vertexIndices, data, i, this.geometryType, bufferGeometry, counters);
                } else {
                    buildPoly(vertexIndices, data, i, this.geometryType, bufferGeometry, holes, counters);
                }
            }
            if (this.geometryType !== TrimbimGeometryType.BRepWithNormals)
                BRepGeometryBuilder.computeNormals(bufferGeometry);

            bufferGeometry = undefined;
        };
    })();

    private buildHoles = (() => {
        const vertex = new Vec3f();
        const vertexUv = new PositionUV();
        const vertexNormal = new PositionNormal();
        const innerWire = new InnerWire();
        const holes = new Map<number, BRepHole>();

        return (brep: BRep | BRepWithUV | BRepWithNormal): Map<number, BRepHole> => {
            holes.clear();

            for (let i = 0, length = brep.innerWiresLength(); i < length; i++) {
                const outerWireId = brep.innerWires(i, innerWire).outerWire();

                if (holes.has(outerWireId)) {
                    const tmp = holes.get(outerWireId);

                    tmp.indices.push(tmp.vertices.length / 3);
                    holes.set(outerWireId, tmp);
                } else {
                    if (this.geometryType === TrimbimGeometryType.BRep) {
                        holes.set(outerWireId, { indices: [0], vertices: [] });
                    } else if (this.geometryType === TrimbimGeometryType.BRepWithNormals) {
                        holes.set(outerWireId, { indices: [0], vertices: [], normals: [] });
                    } else if (this.geometryType === TrimbimGeometryType.BRepWithUV) {
                        holes.set(outerWireId, { indices: [0], vertices: [], uvs: [] });
                    }
                }

                const hole = holes.get(outerWireId);
                for (let j = 0, innerlength = innerWire.vertexIndicesLength(); j < innerlength; j++) {
                    if (this.geometryType === TrimbimGeometryType.BRep && brep instanceof BRep) {
                        brep.vertices(innerWire.vertexIndices(j), vertex);
                        hole.vertices.push(vertex.x(), vertex.y(), vertex.z());
                    } else if (this.geometryType === TrimbimGeometryType.BRepWithUV && brep instanceof BRepWithUV) {
                        brep.vertices(innerWire.vertexIndices(j), vertexUv);
                        hole.vertices.push(
                            vertexUv.position().x(),
                            vertexUv.position().y(),
                            vertexUv.position().z()
                        );
                        hole.uvs.push(vertexUv.uv().u(), vertexUv.uv().v());
                    } else if (this.geometryType === TrimbimGeometryType.BRepWithNormals && brep instanceof BRepWithNormal) {
                        brep.vertices(innerWire.vertexIndices(j), vertexNormal);
                        hole.vertices.push(
                            vertexNormal.position().x(),
                            vertexNormal.position().y(),
                            vertexNormal.position().z()
                        );
                        hole.normals.push(
                            vertexNormal.normal().x() * normalLength,
                            vertexNormal.normal().y() * normalLength,
                            vertexNormal.normal().z() * normalLength
                        );
                    }
                }
            }

            return holes;
        };
    })();

    static computeNormals = (() => {
        const pA = new Vector3();
        const pB = new Vector3();
        const pC = new Vector3();
        const ab = new Vector3();
        const cb = new Vector3();
        let vA = 0;
        let vB = 0;
        let vC = 0;
        let normals: Float32Array;

        return (geometry: GeometryData) => {

            const indices = geometry.indices;
            const positions = geometry.positions;
            if (!normals || normals.length < geometry.normals.length)
                normals = new Float32Array(geometry.normals.length);
            else
                normals.fill(0);

            for (let i = 0, il = geometry.indices.length; i < il; i += 3) {
                vA = indices[i] * 3;
                vB = indices[i + 1] * 3;
                vC = indices[i + 2] * 3;

                pA.fromArray(positions, vA);
                pB.fromArray(positions, vB);
                pC.fromArray(positions, vC);

                cb.subVectors(pC, pB);
                ab.subVectors(pA, pB);
                cb.cross(ab);

                normals[ vA ] += cb.x;
                normals[ vA + 1 ] += cb.y;
                normals[ vA + 2 ] += cb.z;

                normals[ vB ] += cb.x;
                normals[ vB + 1 ] += cb.y;
                normals[ vB + 2 ] += cb.z;

                normals[ vC ] += cb.x;
                normals[ vC + 1 ] += cb.y;
                normals[ vC + 2 ] += cb.z;
            }

            for (let i = 0, il = geometry.normals.length; i < il; i += 3) {
                cb.fromArray(normals, i);
                cb.normalize();
                cb.multiplyScalar(normalLength);
                cb.toArray(geometry.normals, i);
            }
        };
    })();

    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return this.pickFace(geometryIndex, ray);
    }

    pickFace = (() => {
        const plane = new Plane();
        const pointsInside = <HitPoint[]>[];
        const innerWiresLUT: Map<number, number[]> = new Map();

        const v0 = new Vector3();
        const v1 = new Vector3();
        const v2 = new Vector3();

        return (geometryIndex: number, ray: Ray): HitPoint[] => {
            const brep = this.getBRep(geometryIndex);
            pointsInside.length = 0;
            innerWiresLUT.clear();

            for (let i = 0; i < brep.innerWiresLength(); i++) {
                const index = brep.innerWires(i).outerWire();
                if (innerWiresLUT.has(index)) {
                    innerWiresLUT.get(index).push(i);
                } else {
                    innerWiresLUT.set(brep.innerWires(i).outerWire(), [i]);
                }
            }

            const indexOffset = this.getVertexDataSize(this.geometryType);
            const data = this.getBrepData(brep, indexOffset);

            for (let i = 0, length = brep.outerWiresLength(); i < length; i++) {
                const vertexIndices = brep.outerWires(i).vertexIndicesArray();

                this.v0.set(0, 0, 0);
                this.v1.set(0, 0, 0);
                this.v2.set(0,  0, 0);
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
        const point = new Vector3();
        const plane = new Plane();

        return (geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] => {
            const brep = this.getBRep(geometryIndex);
            const result: HitPoint[] = [];

            for (let i = 0, length = brep.outerWiresLength(); i < length; i++) {
                brep.outerWires(i, outerWire);

                this.getVertex(brep, outerWire.vertexIndices(0), vecA);
                this.getVertex(brep, outerWire.vertexIndices(1), point);
                this.getVertex(brep, outerWire.vertexIndices(outerWire.vertexIndicesLength() - 1), vecB);
                plane.setFromCoplanarPoints(vecA, vecB, point);

                for (let j = 0, l = outerWire.vertexIndicesLength(); j < l; j++) {
                    this.getVertex(brep, outerWire.vertexIndices(j), vecA);
                    ray.distanceSqToSegment(vecA, vecB, undefined, point);
                    if (frustum.containsPoint(point)) {
                        result.push({ point: point.clone(), normal: plane.normal.clone(), snapLineStart: vecA.clone(), snapLineEnd: vecB.clone() });
                    }
                    vecB.copy(vecA);
                }
            }
            return result;
        };
    })();

    pickPoint = (() => {
        const position = new Vector3();

        return (geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] => {
            const brep = this.getBRep(geometryIndex);
            const result: HitPoint[] = [];

            for (let i = 0, length = brep.verticesLength(); i < length; i++) {
                this.getVertex(brep, i, position);
                if (frustum.containsPoint(position)) {
                    result.push({ point: position.clone() });
                }
            }

            return result;
        };
    })();

    getVertex = (() => {
        const vertex = new Vec3f();
        const vertexUv = new PositionUV();
        const vertexNormal = new PositionNormal();

        return (brep: BRep | BRepWithUV | BRepWithNormal, i: number, out: Vector3): void => {
            if (brep instanceof BRep)
                brep.vertices(i, vertex);
            else if (brep instanceof BRepWithNormal)
                brep.vertices(i, vertexNormal).position(vertex);
            else if (brep instanceof BRepWithUV)
                brep.vertices(i, vertexUv).position(vertex);
            out.set(vertex.x(), vertex.y(), vertex.z());
        };
    })();


    public insideHole = (() => {
        return (
            point: Vector3,
            plane: Plane,
            indices: number[],
            brep: BRep | BRepWithUV | BRepWithNormal,
            data: Float32Array
        ) => {
            let indexOffset: number;

            if (this.geometryType === TrimbimGeometryType.BRepWithUV) {
                indexOffset = 5;
            } else if (this.geometryType === TrimbimGeometryType.BRepWithNormals) {
                indexOffset = 6;
            } else {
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

    public intersectTriangle = (() => {
        const triangle = new Triangle();
        const v0 = new Vector3();

        return (ray: Ray, a: Vector3, b: Vector3, c: Vector3): HitPoint => {
            triangle.a = a;
            triangle.b = b;
            triangle.c = c;

            if (ray.intersectTriangle(a, b, c, false, v0))
                return { point: v0.clone(), normal: triangle.getNormal(new Vector3()) };
        };
    })();

    public createOrthonormalBasis(refAxis: Vector3, axis0: Vector3, axis1: Vector3): void {
        if (Math.abs(refAxis.x) >= Math.abs(refAxis.y)) {
            // w.x or w.z is the largest magnitude component, swap them
            const invLength = 1.0 / Math.sqrt(refAxis.x * refAxis.x + refAxis.z * refAxis.z);
            axis0.set(-refAxis.z * invLength, 0.0, refAxis.x * invLength);
            axis1.set(
                refAxis.y * axis0.z,
                refAxis.z * axis0.x - refAxis.x * axis0.z,
                -refAxis.y * axis0.x
            );
        } else {
            // w.y or w.z is the largest magnitude component, swap them
            const invLength = 1.0 / Math.sqrt(refAxis.y * refAxis.y + refAxis.z * refAxis.z);
            axis0.set(0.0, refAxis.z * invLength, -refAxis.y * invLength);
            axis1.set(
                refAxis.y * axis0.z - refAxis.z * axis0.y,
                -refAxis.x * axis0.z,
                refAxis.x * axis0.y
            );
        }

        axis0.normalize();
        axis1.normalize();
    }

    private pointInsidePolygon = (() => {
        const axis1 = new Vector3();
        const axis0 = new Vector3();
        const vector3 = new Vector3();

        // Optimized version of https://wrf.ecse.rpi.edu//Research/Short_Notes/pnpoly.html
        return (
            point: Vector3,
            data: Float32Array,
            vertexIndices: Uint16Array,
            indexOffset: number,
            plane: Plane
        ): boolean => {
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

    protected getBRep = (() => {
        const bRep = new BRep();
        return (idx: number): BRep => {
            return this.geometry.bReps(idx, bRep);
        };
    })();

    createGeometryPrototypes(): void {
        this.initGeometryCache(this.geometry.bRepsLength());
        for (let i = 0, l = this.geometry.bRepsLength(); i < l; i++) {
            const poly = this.getBRep(i);
            this.setGeometryPrototype(i, this.createGeometryPrototype(poly));
        }
    }
}

export class BRepWithUVGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType = TrimbimGeometryType.BRepWithUV;

    protected getBRep = (() => {
        const bRep = new BRepWithUV();
        return (idx: number): BRepWithUV => {
            return this.geometry.bRepWithUVs(idx, bRep);
        };
    })();

    createGeometryPrototypes(): void {
        this.initGeometryCache(this.geometry.bRepWithUVsLength());
        for (let i = 0, l = this.geometry.bRepWithUVsLength(); i < l; i++) {
            const poly = this.getBRep(i);
            this.setGeometryPrototype(i, this.createGeometryPrototype(poly));
        }
    }
}

export class BRepWithNormalsGeometryBuilder extends AbstractBRepGeometryBuilder {
    geometryType = TrimbimGeometryType.BRepWithNormals;

    protected getBRep = (() => {
        const bRep = new BRepWithNormal();
        return (idx: number): BRepWithNormal => {
            return this.geometry.bRepWithNormals(idx, bRep);
        };
    })();

    createGeometryPrototypes(): void {
        this.initGeometryCache(this.geometry.bRepWithNormalsLength());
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

    return (
        vertexIndices: Uint16Array,
        data: Float32Array,
        i: number,
        type: TrimbimGeometryType,
        geometry: GeometryData,
        counters: ICounters
    ) => {
        idx0 = vertexIndices[0];
        idx1 = vertexIndices[1];
        idx2 = vertexIndices[2];
        idx3 = vertexIndices[3];

        if (type === TrimbimGeometryType.BRep) {
            idx0 *= 3;
            idx1 *= 3;
            idx2 *= 3;
            idx3 *= 3;
        } else if (type === TrimbimGeometryType.BRepWithUV) {
            idx0 *= 5;
            idx1 *= 5;
            idx2 *= 5;
            idx3 *= 5;
        } else if (type === TrimbimGeometryType.BRepWithNormals) {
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

            geometry.positions[counters.vertex_length     ] = v0.x;
            geometry.positions[counters.vertex_length +  1] = v0.y;
            geometry.positions[counters.vertex_length +  2] = v0.z;
            geometry.positions[counters.vertex_length +  3] = v1.x;
            geometry.positions[counters.vertex_length +  4] = v1.y;
            geometry.positions[counters.vertex_length +  5] = v1.z;
            geometry.positions[counters.vertex_length +  6] = v2.x;
            geometry.positions[counters.vertex_length +  7] = v2.y;
            geometry.positions[counters.vertex_length +  8] = v2.z;
            geometry.positions[counters.vertex_length +  9] = v3.x;
            geometry.positions[counters.vertex_length + 10] = v3.y;
            geometry.positions[counters.vertex_length + 11] = v3.z;

            counters.vertex_count += 4;
            counters.vertex_length += 12;

            if (type === TrimbimGeometryType.BRepWithUV) {
                geometry.uvs[counters.uv_length    ] = data[idx0 + 3];
                geometry.uvs[counters.uv_length + 1] = data[idx0 + 4];
                geometry.uvs[counters.uv_length + 2] = data[idx1 + 3];
                geometry.uvs[counters.uv_length + 3] = data[idx1 + 4];
                geometry.uvs[counters.uv_length + 4] = data[idx2 + 3];
                geometry.uvs[counters.uv_length + 5] = data[idx2 + 4];
                geometry.uvs[counters.uv_length + 6] = data[idx3 + 3];
                geometry.uvs[counters.uv_length + 7] = data[idx3 + 4];
                counters.uv_length += 8;
            } else if (type === TrimbimGeometryType.BRepWithNormals) {
                geometry.normals[counters.normal_length     ] = data[idx0 + 3] * normalLength;
                geometry.normals[counters.normal_length +  1] = data[idx0 + 4] * normalLength;
                geometry.normals[counters.normal_length +  2] = data[idx0 + 5] * normalLength;
                geometry.normals[counters.normal_length +  3] = data[idx1 + 3] * normalLength;
                geometry.normals[counters.normal_length +  4] = data[idx1 + 4] * normalLength;
                geometry.normals[counters.normal_length +  5] = data[idx1 + 5] * normalLength;
                geometry.normals[counters.normal_length +  6] = data[idx2 + 3] * normalLength;
                geometry.normals[counters.normal_length +  7] = data[idx2 + 4] * normalLength;
                geometry.normals[counters.normal_length +  8] = data[idx2 + 5] * normalLength;
                geometry.normals[counters.normal_length +  9] = data[idx3 + 3] * normalLength;
                geometry.normals[counters.normal_length + 10] = data[idx3 + 4] * normalLength;
                geometry.normals[counters.normal_length + 11] = data[idx3 + 5] * normalLength;
                counters.normal_length += 12;
            }
        } else {
            buildPoly(vertexIndices, data, i, type, geometry, undefined, counters);
        }
    };
})();

const buildTriangle = (() => {
    return (
        vertexIndices: Uint16Array,
        data: Float32Array,
        type: TrimbimGeometryType,
        geometry: GeometryData,
        counters: ICounters
    ) => {
        let idx0 = vertexIndices[0];
        let idx1 = vertexIndices[1];
        let idx2 = vertexIndices[2];

        if (type === TrimbimGeometryType.BRep) {
            idx0 *= 3;
            idx1 *= 3;
            idx2 *= 3;
        } else if (type === TrimbimGeometryType.BRepWithUV) {
            idx0 *= 5;
            idx1 *= 5;
            idx2 *= 5;

            geometry.uvs[counters.uv_length    ] = data[idx0 + 3];
            geometry.uvs[counters.uv_length + 1] = data[idx0 + 4];
            geometry.uvs[counters.uv_length + 2] = data[idx1 + 3];
            geometry.uvs[counters.uv_length + 3] = data[idx1 + 4];
            geometry.uvs[counters.uv_length + 4] = data[idx2 + 3];
            geometry.uvs[counters.uv_length + 5] = data[idx2 + 4];

            counters.uv_length += 6;
        } else if (type === TrimbimGeometryType.BRepWithNormals) {
            idx0 *= 6;
            idx1 *= 6;
            idx2 *= 6;

            geometry.normals.set(
                [
                    geometry.normals[counters.normal_length    ] = data[idx0 + 3] * normalLength,
                    geometry.normals[counters.normal_length + 1] = data[idx0 + 4] * normalLength,
                    geometry.normals[counters.normal_length + 2] = data[idx0 + 5] * normalLength,
                    geometry.normals[counters.normal_length + 3] = data[idx1 + 3] * normalLength,
                    geometry.normals[counters.normal_length + 4] = data[idx1 + 4] * normalLength,
                    geometry.normals[counters.normal_length + 5] = data[idx1 + 5] * normalLength,
                    geometry.normals[counters.normal_length + 6] = data[idx2 + 3] * normalLength,
                    geometry.normals[counters.normal_length + 7] = data[idx2 + 4] * normalLength,
                    geometry.normals[counters.normal_length + 8] = data[idx2 + 5] * normalLength
                ],
                counters.normal_length
            );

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

        counters.vertex_count += 3;
        counters.vertex_length += 9;
    };
})();

const buildPoly = (() => {
    const n1 = new Vector3();

    return (
        vertexIndices: Uint16Array,
        data: Float32Array,
        i: number,
        type: TrimbimGeometryType,
        geometry: GeometryData,
        holes: Map<number, BRepHole>,
        counters: ICounters
    ) => {
        const outer_length = vertexIndices.length;
        const offset = counters.vertex_length;

        if (type === TrimbimGeometryType.BRep) {
            for (let j = 0; j < outer_length; j++) {
                const index = vertexIndices[j] * 3;

                geometry.positions[counters.vertex_length] = data[index];
                geometry.positions[counters.vertex_length + 1] = data[index + 1];
                geometry.positions[counters.vertex_length + 2] = data[index + 2];

                counters.vertex_count += 1;
                counters.vertex_length += 3;
            }
        } else if (type === TrimbimGeometryType.BRepWithUV) {
            for (let j = 0; j < outer_length; j++) {
                const index = vertexIndices[j] * 5;

                geometry.positions[counters.vertex_length] = data[index];
                geometry.positions[counters.vertex_length + 1] = data[index + 1];
                geometry.positions[counters.vertex_length + 2] = data[index + 2];

                counters.vertex_count += 1;
                counters.vertex_length += 3;

                geometry.uvs[counters.uv_length] = data[index + 3];
                geometry.uvs[counters.uv_length + 1] = data[index + 4];

                counters.uv_length += 2;
            }
        } else if (type === TrimbimGeometryType.BRepWithNormals) {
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

        getNormal(geometry.positions, n1, (counters.vertex_length - offset) / 3, offset);

        let holes_idx: number[];
        if (holes && holes.has(i)) {
            const hole = holes.get(i);

            holes_idx = hole.indices.map(x => x + outer_length);
            geometry.positions.set(hole.vertices, counters.vertex_length);
            counters.vertex_length += hole.vertices.length;
            counters.vertex_count += hole.vertices.length / 3;

            if (type === TrimbimGeometryType.BRepWithNormals) {
                geometry.normals.set(hole.normals, counters.normal_length);
                counters.normal_length += hole.vertices.length;
            } else if (type === TrimbimGeometryType.BRepWithUV) {
                geometry.uvs.set(hole.uvs, counters.uv_length);
                counters.uv_length += (hole.vertices.length / 3) * 2;
            }
        }

        const earcutData = new Float32Array(geometry.positions.buffer, offset * 4, counters.vertex_length - offset);
        // earcut is 2D algorithm, use largest 2 dimensions for points projection
        const idx = getProjectionDimensions(earcutData, n1);
        earcut(earcutData, holes_idx, 3, idx[0], idx[1],
            (i0: number, i1: number, i2: number) => {
                geometry.indices[counters.index_count++] = i0 + offset / 3;
                geometry.indices[counters.index_count++] = i1 + offset / 3;
                geometry.indices[counters.index_count++] = i2 + offset / 3;
            }
        );
    };
})();

const getNormal = (points: Float32Array | Float64Array, target: Vector3, count: number, offset = 0) => {
    target.set(0, 0, 0);
    let j = 0;

    for (let i = 0, length = count; i < length; i++) {
        j = (i + 1) % count;

        target.x +=
            (points[offset + i * 3 + 1] - points[offset + j * 3 + 1]) *
            (points[offset + i * 3 + 2] + points[offset + j * 3 + 2]);
        target.y +=
            (points[offset + i * 3 + 2] - points[offset + j * 3 + 2]) *
            (points[offset + i * 3    ] + points[offset + j * 3    ]);
        target.z +=
            (points[offset + i * 3    ] - points[offset + j * 3    ]) *
            (points[offset + i * 3 + 1] + points[offset + j * 3 + 1]);
    }

    target.normalize();
};

const getNormalFromTrimBIM = (
    target: Vector3,
    data: Float32Array,
    vertexIndices: Uint16Array,
    indexOffset: number
) => {
    target.set(0, 0, 0);

    for (let i = 0, length = vertexIndices.length; i < length; i++) {
        const j = (i + 1) % length;
        const iIndex = vertexIndices[i] * indexOffset;
        const jIndex = vertexIndices[j] * indexOffset;

        target.x += (data[iIndex + 1] - data[jIndex + 1]) * (data[iIndex + 2] + data[jIndex + 2]);
        target.y += (data[iIndex + 2] - data[jIndex + 2]) * (data[iIndex    ] + data[jIndex    ]);
        target.z += (data[iIndex    ] - data[jIndex    ]) * (data[iIndex + 1] + data[jIndex + 1]);
    }

    target.normalize();
};

function getProjectionDimensions(positions: Float32Array, normal: Vector3): number[] {
    const x = Math.abs(normal.x);
    const y = Math.abs(normal.y);
    const z = Math.abs(normal.z);
    return z > x && z > y ? normal.z > 0 ? [0, 1] : [1, 0] :
        y > x && y > z ? normal.y > 0 ? [2, 0] : [0, 2] :
            normal.x > 0 ? [1, 2] : [2, 1];
}
