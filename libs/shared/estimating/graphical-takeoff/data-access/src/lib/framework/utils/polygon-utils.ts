import { Injectable } from '@angular/core';
import {
  FabricAreaTakeoffAnnotation,
  FabricAvoidanceAreaAnnotation,
  FabricPolygonAnnotation,
  FabricPolygonWorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Injectable({
  providedIn: 'root',
})
export class PolygonUtils {
  recalculateAndSetPolygonPositionBasedOnPoints(
    polygon:
      | FabricPolygonAnnotation
      | FabricAreaTakeoffAnnotation
      | FabricPolygonWorkspaceAnnotation
      | FabricAvoidanceAreaAnnotation
  ) {
    const matrix = polygon.calcTransformMatrix();
    const transformedPoints = polygon.points
      .map((point) => {
        return new fabric.Point(point.x - polygon.pathOffset.x, point.y - polygon.pathOffset.y);
      })
      .map((pct) => {
        return fabric.util.transformPoint(pct, matrix);
      });
    polygon.points = transformedPoints;

    this.setPolygonPositionBasedOnPoints(polygon);
  }

  setPolygonPositionBasedOnPoints(
    polygon:
      | FabricPolygonAnnotation
      | FabricAreaTakeoffAnnotation
      | FabricPolygonWorkspaceAnnotation
      | FabricAvoidanceAreaAnnotation
  ) {
    // _calcDimensions() use the points of polygon to calculate the dimensions and position
    const calcDimensions = polygon._calcDimensions();

    polygon.width = calcDimensions.width;
    polygon.height = calcDimensions.height;

    // pathOffset is the center of the polygon
    polygon.pathOffset = new fabric.Point(
      calcDimensions.left + calcDimensions.width / 2,
      calcDimensions.top + calcDimensions.height / 2
    );

    // if polygon is not in a group (multi-select), set the left and top properties
    // otherwise, the left and top properties are relative to the group
    if (!polygon.group) {
      polygon.left = calcDimensions.left - polygon.strokeWidth / 2;
      polygon.top = calcDimensions.top - polygon.strokeWidth / 2;
    }
  }
}
