import { AABB3f, Entity, Placement3, Vec3d, Vec3f } from "../TrimBim_generated";
import { Matrix4, Vector3 } from "three";
export class TrimbimUtils {
    static setTransform(entityId, entities, transform) {
        // TODO: memory
        const entity = entities.entities(entityId);
        TrimbimUtils.matrix4ToPlacement(transform, entity.globalPlacement());
    }
}
TrimbimUtils.getTransform = (() => {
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
TrimbimUtils.getBoundingBox = (() => {
    const aabb = new AABB3f();
    return (definition, box) => {
        definition.boundingBox(aabb);
        TrimbimUtils.aabbToBox(aabb, box);
    };
})();
TrimbimUtils.aabbToBox = (() => {
    const vec3 = new Vec3f();
    return (aabb, box) => {
        aabb.min(vec3);
        box.min.set(unNaN(vec3.x()), unNaN(vec3.y()), unNaN(vec3.z()));
        aabb.max(vec3);
        box.max.set(unNaN(vec3.x()), unNaN(vec3.y()), unNaN(vec3.z()));
    };
})();
TrimbimUtils.xrefToMatrix4 = (() => {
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
TrimbimUtils.placementToMatrix4 = (() => {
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
TrimbimUtils.matrix4ToPlacement = (() => {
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
function unNaN(n) {
    return Number.isNaN(n) || !Number.isFinite(n) ? 0 : n;
}
//# sourceMappingURL=TrimbimUtils.js.map