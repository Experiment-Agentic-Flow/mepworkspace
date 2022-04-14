import {
    AABB3f,
    Entity,
    GeometryDefinition,
    GeometryInstance,
    ModelEntities,
    ModelGeometry,
    Placement3,
    Vec3d, Vec3f, XRef
} from "../TrimBim_generated";
import {Box3, Matrix4, Vector3} from "three";

export class TrimbimUtils {

    static getTransform = (() => {
        const entity = new Entity();
        const placement = new Placement3();
        const instanceTransform = new Matrix4();
        const entityTransform = new Matrix4();

        return (instance: GeometryInstance, entities: ModelEntities, geometry: ModelGeometry, transform: Matrix4) => {
            entities.entities(instance.entityId(), entity);
            TrimbimUtils.placementToMatrix4(geometry.localPlacements(instance.localPlacementId(), placement), instanceTransform);
            TrimbimUtils.placementToMatrix4(entity.globalPlacement(placement), entityTransform);
            transform.multiplyMatrices(entityTransform, instanceTransform);
        };
    })();

    static setTransform(entityId: number, entities: ModelEntities, transform: Matrix4): void {
        // TODO: memory
        const entity = entities.entities(entityId);
        TrimbimUtils.matrix4ToPlacement(transform, entity.globalPlacement());
    }

    static getBoundingBox = (() => {
        const aabb = new AABB3f();

        return (definition: GeometryDefinition, box: Box3) => {
            definition.boundingBox(aabb);
            TrimbimUtils.aabbToBox(aabb, box);
        };
    })();

    static aabbToBox = (() => {
        const vec3 = new Vec3f();

        return (aabb: AABB3f, box: Box3) => {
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

        return (xref: XRef, out: Matrix4) => {
            xref.scale(scale);
            xref.origin(origin);
            xref.axisX(xAxis);
            xref.axisY(yAxis);
            xref.axisZ(zAxis);

            out.set(
                xAxis.x(), yAxis.x(), zAxis.x(), origin.x(),
                xAxis.y(), yAxis.y(), zAxis.y(), origin.y(),
                xAxis.z(), yAxis.z(), zAxis.z(), origin.z(),
                0, 0, 0, 1
            );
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

        return (localPlacement: Placement3, out: Matrix4) => {
            localPlacement.origin(vec3d);
            origin.set(unNaN(vec3d.x()), unNaN(vec3d.y()), unNaN(vec3d.z()));
            localPlacement.xAxis(vec3f);
            xAxis.set(unNaN(vec3f.x()), unNaN(vec3f.y()), unNaN(vec3f.z()));
            localPlacement.yAxis(vec3f);
            yAxis.set(unNaN(vec3f.x()), unNaN(vec3f.y()), unNaN(vec3f.z()));
            zAxis.crossVectors(xAxis, yAxis);

            out.set(
                xAxis.x, yAxis.x, zAxis.x, origin.x,
                xAxis.y, yAxis.y, zAxis.y, origin.y,
                xAxis.z, yAxis.z, zAxis.z, origin.z,
                0, 0, 0, 1
            );
            return out;
        };
    })();

    static matrix4ToPlacement = (() => {
        const vec3d = new Vec3d();
        const vec3f = new Vec3f();

        return (matrix: Matrix4, placement: Placement3) => {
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
}

function unNaN(n: number): number {
    return Number.isNaN(n) || !Number.isFinite(n) ? 0 : n;
}
