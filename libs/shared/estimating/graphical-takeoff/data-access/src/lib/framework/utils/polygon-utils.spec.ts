import { TestBed } from '@angular/core/testing';
import {
  FabricAreaTakeoffAnnotation,
  FabricAvoidanceAreaAnnotation,
  FabricPolygonAnnotation,
  FabricPolygonWorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { PolygonUtils } from './polygon-utils';

describe('PolygonUtils', () => {
  type Polygon =
    | FabricPolygonAnnotation
    | FabricAreaTakeoffAnnotation
    | FabricPolygonWorkspaceAnnotation
    | FabricAvoidanceAreaAnnotation;

  describe('recalculateAndSetPolygonPositionBasedOnPoints', () => {
    it('should set points and position', () => {
      const polygon = {
        calcTransformMatrix: () => [1, 2],
        points: [
          { x: 2, y: 2 },
          { x: 3, y: 3 },
          { x: 4, y: 4 },
        ],
        _calcDimensions: () => ({ left: 1, top: 1, width: 1, height: 1 }),
        width: 2,
        height: 2,
        pathOffset: { x: 2, y: 2 },
        left: 2,
        top: 2,
        group: {},
        strokeWidth: 2,
      } as Polygon;
      const transformPointSpy = jest.spyOn(fabric.util, 'transformPoint').mockImplementation((point) => point);

      const polygonUtils = TestBed.inject(PolygonUtils);
      jest.spyOn(polygonUtils, 'setPolygonPositionBasedOnPoints');

      polygonUtils.recalculateAndSetPolygonPositionBasedOnPoints(polygon);

      expect(transformPointSpy).toHaveBeenCalledTimes(polygon.points.length);
      expect(polygon.points).toEqual([new fabric.Point(0, 0), new fabric.Point(1, 1), new fabric.Point(2, 2)]);
      expect(polygonUtils.setPolygonPositionBasedOnPoints).toHaveBeenCalledWith(polygon);
    });
  });

  describe('setPolygonPositionBasedOnPoints', () => {
    it('should set position relative to the group when in a group', () => {
      const polygon = {
        _calcDimensions: () => ({ left: 1, top: 1, width: 1, height: 1 }),
        width: 2,
        height: 2,
        pathOffset: { x: 2, y: 2 },
        left: 2,
        top: 2,
        group: {},
        strokeWidth: 2,
      } as Polygon;

      TestBed.inject(PolygonUtils).setPolygonPositionBasedOnPoints(polygon);

      expect(polygon.width).toBe(1);
      expect(polygon.height).toBe(1);
      expect(polygon.pathOffset).toEqual(new fabric.Point(1.5, 1.5));
    });

    it('should set set the left and top when not in group', () => {
      const polygon = {
        _calcDimensions: () => ({ left: 1, top: 1, width: 1, height: 1 }),
        width: 2,
        height: 2,
        pathOffset: { x: 2, y: 2 },
        left: 2,
        top: 2,
        group: undefined,
        strokeWidth: 2,
      } as Polygon;

      TestBed.inject(PolygonUtils).setPolygonPositionBasedOnPoints(polygon);

      expect(polygon.width).toBe(1);
      expect(polygon.height).toBe(1);
      expect(polygon.pathOffset).toEqual(new fabric.Point(1.5, 1.5));

      expect(polygon.left).toBe(0);
      expect(polygon.top).toBe(0);
    });
  });
});
