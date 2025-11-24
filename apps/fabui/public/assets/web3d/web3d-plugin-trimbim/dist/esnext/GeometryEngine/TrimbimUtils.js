import { AABB3f, Entity, Placement3, Vec3d, Vec3f } from "../TrimBim_generated/index.js";
import { Line3, Matrix4, Triangle, Vector3 } from "three";
import { Capsule } from "@technology/web3d/dist/esnext/Helpers/Capsule.js";
import { iterate } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
export class TrimbimUtils {
    static getTransform = (() => {
        const entity = new Entity();
        const placement = new Placement3();
        const instanceTransform = new Matrix4();
        const entityTransform = new Matrix4();
        return (instance, entities, geometry, transform) => {
            entities.entities(instance.entityId(), entity);
            TrimbimUtils.placementToMatrix4(geometry.localPlacements(instance.localPlacementId(), placement), instanceTransform);
            TrimbimUtils.placementToMatrix4(entity.globalPlacement(placement), entityTransform);
            transform.multiplyMatrices(entityTransform, instanceTransform);
        };
    })();
    static setTransform(entityId, entities, transform) {
        // TODO: memory
        const entity = entities.entities(entityId);
        TrimbimUtils.matrix4ToPlacement(transform, entity.globalPlacement());
    }
    static getBoundingBox = (() => {
        const aabb = new AABB3f();
        return (definition, box) => {
            definition.boundingBox(aabb);
            TrimbimUtils.aabbToBox(aabb, box);
        };
    })();
    static aabbToBox = (() => {
        const vec3 = new Vec3f();
        return (aabb, box) => {
            aabb.min(vec3);
            box.min.set(unNaN(vec3.x()), unNaN(vec3.y()), unNaN(vec3.z()));
            aabb.max(vec3);
            box.max.set(unNaN(vec3.x()), unNaN(vec3.y()), unNaN(vec3.z()));
        };
    })();
    static xrefToMatrix4 = (() => {
        const origin = new Vec3d();
        const xAxis = new Vec3d();
        const yAxis = new Vec3d();
        const zAxis = new Vec3d();
        const scale = new Vec3d();
        const scaleVec = new Vector3();
        return (xref, out) => {
            xref.scale(scale);
            xref.origin(origin);
            xref.axisX(xAxis);
            xref.axisY(yAxis);
            xref.axisZ(zAxis);
            out.set(xAxis.x(), yAxis.x(), zAxis.x(), origin.x(), xAxis.y(), yAxis.y(), zAxis.y(), origin.y(), xAxis.z(), yAxis.z(), zAxis.z(), origin.z(), 0, 0, 0, 1);
            out.scale(scaleVec.set(scale.x(), scale.y(), scale.z()));
            return out;
        };
    })();
    static placementToMatrix4 = (() => {
        const origin = new Vector3();
        const xAxis = new Vector3();
        const yAxis = new Vector3();
        const zAxis = new Vector3();
        const vec3d = new Vec3d();
        const vec3f = new Vec3f();
        return (localPlacement, out) => {
            localPlacement.origin(vec3d);
            origin.set(unNaN(vec3d.x()), unNaN(vec3d.y()), unNaN(vec3d.z()));
            localPlacement.xAxis(vec3f);
            xAxis.set(unNaN(vec3f.x()), unNaN(vec3f.y()), unNaN(vec3f.z()));
            localPlacement.yAxis(vec3f);
            yAxis.set(unNaN(vec3f.x()), unNaN(vec3f.y()), unNaN(vec3f.z()));
            zAxis.crossVectors(xAxis, yAxis);
            out.set(xAxis.x, yAxis.x, zAxis.x, origin.x, xAxis.y, yAxis.y, zAxis.y, origin.y, xAxis.z, yAxis.z, zAxis.z, origin.z, 0, 0, 0, 1);
            return out;
        };
    })();
    static matrix4ToPlacement = (() => {
        const vec3d = new Vec3d();
        const vec3f = new Vec3f();
        return (matrix, placement) => {
            // TODO: scaling saved incorrectly :(
            const origin = placement.origin(vec3d);
            origin.mutate_x(matrix.elements[12]);
            origin.mutate_y(matrix.elements[13]);
            origin.mutate_z(matrix.elements[14]);
            const xAxis = placement.xAxis(vec3f);
            xAxis.mutate_x(matrix.elements[0]);
            xAxis.mutate_y(matrix.elements[1]);
            xAxis.mutate_z(matrix.elements[2]);
            const yAxis = placement.yAxis(vec3f);
            yAxis.mutate_x(matrix.elements[4]);
            yAxis.mutate_y(matrix.elements[5]);
            yAxis.mutate_z(matrix.elements[6]);
        };
    })();
    static getBoundingBoxLongestAxis = (() => {
        const start = new Vector3();
        const end = new Vector3();
        const mid = new Vector3();
        const size = new Vector3();
        const line = new Line3();
        return (boundingBox) => {
            start.copy(boundingBox.min);
            end.copy(boundingBox.max);
            mid.addVectors(start, end).multiplyScalar(0.5);
            boundingBox.getSize(size);
            // Setting start and end to represent the longest axis of the box:
            if (size.x >= size.y && size.x >= size.z) {
                start.set(start.x, mid.y, mid.z);
                end.set(end.x, mid.y, mid.z);
            }
            else if (size.y >= size.z) {
                start.set(mid.x, start.y, mid.z);
                end.set(mid.x, end.y, mid.z);
            }
            else {
                start.set(mid.x, mid.y, start.z);
                end.set(mid.x, mid.y, end.z);
            }
            line.start = start.clone();
            line.end = end.clone();
            return line;
        };
    })();
    static meshCapsuleIntersect = (() => {
        const triangle = new Triangle();
        const v = new Vector3();
        const _capsule = new Capsule();
        const triangleHit = {
            point: new Vector3(),
            normal: new Vector3(),
            depth: 0,
        };
        const MIN_AREA = 0.05; // TODO: Expose as setting?
        // TODO: Test with cheaper maths for early rejects? E.g. with capsule bounding box? Objects can be large and complex, and have no internal tree structure
        // TODO: Support non-indexed geometry?
        return (meshData, capsule, intersection) => {
            _capsule.copy(capsule);
            let hit = false;
            iterate(meshData, (g) => {
                if (!g.positions)
                    return;
                for (let i = 0; i < g.indicesLength / 3; ++i) {
                    triangle.a.fromArray(g.positions, 3 * g.indices[i * 3]);
                    triangle.b.fromArray(g.positions, 3 * g.indices[i * 3 + 1]);
                    triangle.c.fromArray(g.positions, 3 * g.indices[i * 3 + 2]);
                    if (triangle.getArea() < MIN_AREA)
                        continue;
                    if (_capsule.intersectsTriangle(triangle, triangleHit)) {
                        hit = true;
                        _capsule.translate(triangleHit.normal.multiplyScalar(triangleHit.depth));
                    }
                }
            });
            if (hit) {
                _capsule.getCenter(intersection.normal).sub(capsule.getCenter(v));
                intersection.depth = intersection.normal.length();
                intersection.normal.normalize();
            }
            return hit;
        };
    })();
}
function unNaN(n) {
    return Number.isNaN(n) || !Number.isFinite(n) ? 0 : n;
}
//# sourceMappingURL=TrimbimUtils.js.map