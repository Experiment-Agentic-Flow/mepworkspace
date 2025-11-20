import { Box3, Vector3 } from "three";
import { TrimbimUtils } from "./TrimbimUtils.js";
import { BRepGeometryBuilder, BRepWithNormalsGeometryBuilder, BRepWithUVGeometryBuilder } from "./GeometryBuilders/BRepGeometryBuilder.js";
import { SweptDiskSolidGeometryBuilder } from "./GeometryBuilders/SweptDiskSolidGeometryBuilder.js";
import { CenterPickableGeometryBuilder } from "./GeometryBuilders/CenterPickableGeometryBuilder.js";
/**
 * This class implements a hacky broken logic for detecting central lines of breps with profiles
 * because we dont have enough information inside trimbim, we try to guess instead
 */
export class CenterPickHelper {
    queryManager;
    static CENTER_LINE_SNAPPING_PROFILES = [
        "IfcIShapeProfile",
        "IfcCircleProfile",
        "IfcCircleHollowProfile",
        "IfcRectangleHollowProfile",
        "IfcLShapeProfile",
        "IfcUShapeProfile",
        "IfcCShapeProfile",
        "IfcCCShapeProfile",
        "IfcTShapeProfile"
    ];
    static CENTER_LINE_SNAPPING_PROFILE_TYPE_NUMBER = [
        588, // IProfile
        589, // LProfile
        591, // UProfile
        593, // Round bar
        594, // Round tube
        595, // Rectangular tube
        596, // CCProfile
        597, // TProfile"
    ];
    brepCentralLinePickableCache = new Map();
    constructor(queryManager) {
        this.queryManager = queryManager;
    }
    isBrepCentralLinePickable(gb, queryManager, entityId, geometryIndex) {
        const key = gb.checkSum.clear().add(gb.modelIDHash).add(geometryIndex).get();
        let value = this.brepCentralLinePickableCache.get(key);
        if (value !== undefined)
            return value;
        // We assume that all entities with the same geometry have same profiles defined in properties, so we cache by geometryIndex (not entityId)
        value = queryManager.findProfileByKeyWords(entityId, CenterPickHelper.CENTER_LINE_SNAPPING_PROFILES, CenterPickHelper.CENTER_LINE_SNAPPING_PROFILE_TYPE_NUMBER) ||
            gb.isTubeLikeShape(geometryIndex);
        this.brepCentralLinePickableCache.set(key, value);
        return value;
    }
    pickCentralLine(gb, definition, ray, frustum, entityId, points) {
        if (gb instanceof BRepGeometryBuilder || gb instanceof BRepWithNormalsGeometryBuilder || gb instanceof BRepWithUVGeometryBuilder) {
            if (this.isBrepCentralLinePickable(gb, this.queryManager, entityId, definition.index()))
                this.pickBrepCentralLine(definition, ray, frustum, points);
        }
        else if (gb instanceof SweptDiskSolidGeometryBuilder) {
            points.push(...gb.pickLine(definition.index(), ray, frustum));
        }
    }
    pickBrepCentralLine = (() => {
        const point = new Vector3();
        const box = new Box3();
        return (definition, ray, frustum, hitPoints) => {
            TrimbimUtils.getBoundingBox(definition, box);
            const centralLine = TrimbimUtils.getBoundingBoxLongestAxis(box);
            ray.distanceSqToSegment(centralLine.start, centralLine.end, undefined, point);
            if (frustum.containsPoint(point))
                hitPoints.push({ point: point.clone(), snapLineStart: centralLine.start.clone(), snapLineEnd: centralLine.end.clone(), snapType: 3 /* SnapType.CENTER_LINE */ });
        };
    })();
    pickCenterPoint(gb, geometryIndex, ray, frustum, points) {
        if (gb instanceof CenterPickableGeometryBuilder)
            points.push(...gb.pickCenterPoint(geometryIndex, ray, frustum));
        else if (gb instanceof SweptDiskSolidGeometryBuilder)
            points.push(...gb.pickPoint(geometryIndex, ray, frustum));
    }
}
//# sourceMappingURL=CenterPickHelper.js.map