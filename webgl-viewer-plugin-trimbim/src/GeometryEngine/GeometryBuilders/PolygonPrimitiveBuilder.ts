import { earcut } from "../earcut";

import { Geometry } from "./GeometryBuilder";
import { Vector3 } from "../ThreeMath";
import { TrimbimGeometryType } from "../../interfaces";

export interface ICounters {
    index_count: number;
    vertex_count: number;
    vertex_length: number;
    uv_length: number;
    normal_count: number;
    normal_length: number;
}

export const buildQuad = (() => {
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
        geometry: Geometry,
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

        v0.set(data[idx0 + 0], data[idx0 + 1], data[idx0 + 2]);
        v1.set(data[idx1 + 0], data[idx1 + 1], data[idx1 + 2]);
        v2.set(data[idx2 + 0], data[idx2 + 1], data[idx2 + 2]);
        v3.set(data[idx3 + 0], data[idx3 + 1], data[idx3 + 2]);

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

            geometry.vertices.set(
                [v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z],
                counters.vertex_length
            );

            counters.vertex_count += 4;
            counters.vertex_length += 12;

            if (type === TrimbimGeometryType.BRepWithUV) {
                geometry.uvs.set(
                    [
                        data[idx0 + 3],
                        data[idx0 + 4],
                        data[idx1 + 3],
                        data[idx1 + 4],
                        data[idx2 + 3],
                        data[idx2 + 4],
                        data[idx3 + 3],
                        data[idx3 + 4]
                    ],
                    counters.uv_length
                );

                counters.uv_length += 8;
            } else if (type === TrimbimGeometryType.BRepWithNormals) {
                geometry.normals.set(
                    [
                        data[idx0 + 3] * 32767,
                        data[idx0 + 4] * 32767,
                        data[idx0 + 5] * 32767,
                        data[idx1 + 3] * 32767,
                        data[idx1 + 4] * 32767,
                        data[idx1 + 5] * 32767,
                        data[idx2 + 3] * 32767,
                        data[idx2 + 4] * 32767,
                        data[idx2 + 5] * 32767,
                        data[idx3 + 3] * 32767,
                        data[idx3 + 4] * 32767,
                        data[idx3 + 5] * 32767
                    ],
                    counters.normal_length
                );

                counters.normal_length += 12;
            }
        } else {
            buildPoly(vertexIndices, data, i, type, geometry, counters);
        }
    };
})();

export const buildTriangle = (() => {
    return (
        vertexIndices: Uint16Array,
        data: Float32Array,
        type: TrimbimGeometryType,
        geometry: Geometry,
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

            geometry.uvs.set(
                [
                    data[idx0 + 3],
                    data[idx0 + 4],
                    data[idx1 + 3],
                    data[idx1 + 4],
                    data[idx2 + 3],
                    data[idx2 + 4]
                ],
                counters.uv_length
            );

            counters.uv_length += 6;
        } else if (type === TrimbimGeometryType.BRepWithNormals) {
            idx0 *= 6;
            idx1 *= 6;
            idx2 *= 6;

            geometry.normals.set(
                [
                    data[idx0 + 3] * 32767,
                    data[idx0 + 4] * 32767,
                    data[idx0 + 5] * 32767,
                    data[idx1 + 3] * 32767,
                    data[idx1 + 4] * 32767,
                    data[idx1 + 5] * 32767,
                    data[idx2 + 3] * 32767,
                    data[idx2 + 4] * 32767,
                    data[idx2 + 5] * 32767
                ],
                counters.normal_length
            );

            counters.normal_length += 9;
        }

        geometry.indices[counters.index_count] = counters.vertex_count + 0;
        geometry.indices[counters.index_count + 1] = counters.vertex_count + 1;
        geometry.indices[counters.index_count + 2] = counters.vertex_count + 2;

        counters.index_count += 3;

        geometry.vertices[counters.vertex_length] = data[idx0 + 0];
        geometry.vertices[counters.vertex_length + 1] = data[idx0 + 1];
        geometry.vertices[counters.vertex_length + 2] = data[idx0 + 2];

        geometry.vertices[counters.vertex_length + 3] = data[idx1 + 0];
        geometry.vertices[counters.vertex_length + 4] = data[idx1 + 1];
        geometry.vertices[counters.vertex_length + 5] = data[idx1 + 2];

        geometry.vertices[counters.vertex_length + 6] = data[idx2 + 0];
        geometry.vertices[counters.vertex_length + 7] = data[idx2 + 1];
        geometry.vertices[counters.vertex_length + 8] = data[idx2 + 2];

        counters.vertex_count += 3;
        counters.vertex_length += 9;
    };
})();

export const buildPoly = (() => {
    const n1 = new Vector3();

    return (
        vertexIndices: Uint16Array,
        data: Float32Array,
        i: number,
        type: TrimbimGeometryType,
        geometry: Geometry,
        counters: ICounters
    ) => {
        const outer_length = vertexIndices.length;
        const offset = counters.vertex_length;

        if (type === TrimbimGeometryType.BRep) {
            for (let j = 0; j < outer_length; j++) {
                const index = vertexIndices[j] * 3;

                geometry.vertices[counters.vertex_length] = data[index];
                geometry.vertices[counters.vertex_length + 1] = data[index + 1];
                geometry.vertices[counters.vertex_length + 2] = data[index + 2];

                counters.vertex_count += 1;
                counters.vertex_length += 3;
            }
        } else if (type === TrimbimGeometryType.BRepWithUV) {
            for (let j = 0; j < outer_length; j++) {
                const index = vertexIndices[j] * 5;

                geometry.vertices[counters.vertex_length] = data[index];
                geometry.vertices[counters.vertex_length + 1] = data[index + 1];
                geometry.vertices[counters.vertex_length + 2] = data[index + 2];

                counters.vertex_count += 1;
                counters.vertex_length += 3;

                geometry.uvs[counters.uv_length] = data[index + 3];
                geometry.uvs[counters.uv_length + 1] = data[index + 4];

                counters.uv_length += 2;
            }
        } else if (type === TrimbimGeometryType.BRepWithNormals) {
            for (let j = 0; j < outer_length; j++) {
                const index = vertexIndices[j] * 6;

                geometry.vertices[counters.vertex_length] = data[index];
                geometry.vertices[counters.vertex_length + 1] = data[index + 1];
                geometry.vertices[counters.vertex_length + 2] = data[index + 2];

                counters.vertex_count += 1;
                counters.vertex_length += 3;

                geometry.normals[counters.normal_length] = data[index + 3] * 32767;
                geometry.normals[counters.normal_length + 1] = data[index + 4] * 32767;
                geometry.normals[counters.normal_length + 2] = data[index + 5] * 32767;

                counters.normal_length += 3;
            }
        }

        let holes_idx: number[] = undefined;

        if (geometry.holes.has(i)) {
            const holes = geometry.holes.get(i);

            holes_idx = holes.indices.map(x => x + outer_length);
            geometry.vertices.set(holes.vertices, counters.vertex_length);
            counters.vertex_length += holes.vertices.length;
            counters.vertex_count += holes.vertices.length / 3;

            if (type === TrimbimGeometryType.BRepWithNormals) {
                geometry.normals.set(holes.normals, counters.normal_length);
                counters.normal_length += holes.vertices.length;
            } else if (type === TrimbimGeometryType.BRepWithUV) {
                geometry.uvs.set(holes.uvs, counters.uv_length);
                counters.uv_length += (holes.vertices.length / 3) * 2;
            }
        }

        getNormal(geometry.vertices, n1, (counters.vertex_length - offset) / 3, offset);
        const twoD = projectPoints(geometry.vertices, n1, counters.vertex_length - offset, offset);
        const indices = earcut(twoD, holes_idx, 2);

        for (let j = 0, length = indices.length; j < length; j++) {
            indices[j] = indices[j] + offset / 3;
        }

        geometry.indices.set(indices, counters.index_count);

        counters.index_count += indices.length;
    };
})();

export const getNormal = (points: Float32Array, target: Vector3, count: number, offset = 0) => {
    target.set(0, 0, 0);
    let j = 0;

    for (let i = 0, length = count; i < length; i++) {
        j = (i + 1) % count;

        target.x +=
            (points[offset + i * 3 + 1] - points[offset + j * 3 + 1]) *
            (points[offset + i * 3 + 2] + points[offset + j * 3 + 2]);
        target.y +=
            (points[offset + i * 3 + 2] - points[offset + j * 3 + 2]) *
            (points[offset + i * 3 + 0] + points[offset + j * 3 + 0]);
        target.z +=
            (points[offset + i * 3 + 0] - points[offset + j * 3 + 0]) *
            (points[offset + i * 3 + 1] + points[offset + j * 3 + 1]);
    }

    target.normalize();
};

export const getNormalFromTrimBIM = (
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
        target.y += (data[iIndex + 2] - data[jIndex + 2]) * (data[iIndex + 0] + data[jIndex + 0]);
        target.z += (data[iIndex + 0] - data[jIndex + 0]) * (data[iIndex + 1] + data[jIndex + 1]);
    }

    target.normalize();
};

/*
 * Convert 3d points to 2d
 */
export const projectPoints = (() => {
    const locx = new Vector3();
    const locy = new Vector3();

    const tmp0 = new Vector3();
    const tmp1 = new Vector3();

    const v0 = new Vector3();
    const v1 = new Vector3();

    return (points: Float32Array, normal: Vector3, count: number, offset = 0) => {
        const planeCoords = new Float32Array((count * 2) / 3);

        v0.set(points[offset + 0], points[offset + 1], points[offset + 2]);
        v1.set(points[offset + 3], points[offset + 4], points[offset + 5]);

        locx.subVectors(v0, v1);
        locy.crossVectors(normal, locx);

        locx.normalize();
        locy.normalize();

        for (let i = 0, l = count / 3; i < l; i++) {
            tmp0.set(
                points[offset + i * 3],
                points[offset + i * 3 + 1],
                points[offset + i * 3 + 2]
            );
            tmp1.set(
                points[offset + i * 3],
                points[offset + i * 3 + 1],
                points[offset + i * 3 + 2]
            );

            planeCoords[i * 2] = tmp0.sub(v0).dot(locx);
            planeCoords[i * 2 + 1] = tmp1.sub(v0).dot(locy);
        }

        return planeCoords;
    };
})();
