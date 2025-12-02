import { inject, Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroupType,
  AnnotationType,
  AvoidanceAreaAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Point } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { LengthTakeoffProcessor } from '../length-takeoff/length-takeoff.processor';
import { AutoBranchingProcessor } from './auto-branching.processor';

@Injectable({
  providedIn: 'root',
})
export class AutoBranchingManager {
  readonly annotationsApi = inject(AnnotationsApi);
  readonly autoBranchingProcessor = inject(AutoBranchingProcessor);
  readonly lengthTakeoffProcessor = inject(LengthTakeoffProcessor);

  connectPointsToEndpoint(startPointIds: string[], endpointId: string) {
    const { startPointsCoords, endpointCoords, pathways, avoidanceAreas } = this.getGeometryDataFromAnnotations(
      endpointId,
      startPointIds
    );

    const allRoutes = this.autoBranchingProcessor.generateRoutesPerStartPoints(
      startPointsCoords,
      endpointCoords,
      pathways,
      avoidanceAreas
    );
    const smallestDistanceRoutes = allRoutes.map((routesPerStartPoint) => {
      return routesPerStartPoint.reduce((smallest, current) => {
        // if the distance of the route from pathway and the direct orthogonal distance is almost the same, go with
        // pathway route
        const tolerance = 1;
        const currentScore = current.length + (!current.pathwayId ? tolerance : 0);
        const smallestScore = smallest.length + (!smallest.pathwayId ? tolerance : 0);
        return currentScore < smallestScore ? current : smallest;
      });
    });

    smallestDistanceRoutes.forEach(({ points }) => {
      this.lengthTakeoffProcessor.createGroup(points);
    });
  }

  private getGeometryDataFromAnnotations(endpointId: string, startPointIds: string[]) {
    const startPointsCoords: Point[] = [];
    let endpointCoords: Point;
    const pathways: { id: string; points: Point[] }[] = [];
    const avoidanceAreas: Point[][] = [];

    this.annotationsApi.annotationGroups().forEach((group) => {
      const groupType = group.annotations[0].groupType;
      switch (groupType) {
        case AnnotationGroupType.manualCountTakeoff:
        case AnnotationGroupType.autoCountTakeoff:
        case AnnotationGroupType.lengthTakeoff: {
          group.annotations.forEach((annotation) => {
            if (annotation.id === endpointId) {
              endpointCoords = { x: annotation.left, y: annotation.top };
            } else if (startPointIds.includes(annotation.id)) {
              startPointsCoords.push({ x: annotation.left, y: annotation.top });
            }
          });
          break;
        }

        case AnnotationGroupType.pathway: {
          pathways.push({
            id: group.id,
            points: group.annotations
              .filter((annotation) => annotation.type === AnnotationType.circle)
              .map((annotation) => ({
                x: annotation.left,
                y: annotation.top,
              })),
          });
          break;
        }

        case AnnotationGroupType.avoidanceArea: {
          group.annotations.forEach((annotation: AvoidanceAreaAnnotation) => {
            avoidanceAreas.push(annotation.points);
          });
          break;
        }
      }
    });
    return { startPointsCoords, endpointCoords, pathways, avoidanceAreas };
  }
}
