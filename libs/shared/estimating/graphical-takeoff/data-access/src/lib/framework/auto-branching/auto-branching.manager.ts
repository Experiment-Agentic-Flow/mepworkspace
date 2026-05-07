import { inject, Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroupType,
  AnnotationType,
  AvoidanceAreaAnnotationGroup,
  PathwayAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Point } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { verticalLength } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { LengthTakeoffProcessor } from '../length-takeoff/length-takeoff.processor';
import { AutoBranchingProcessor } from './auto-branching.processor';

export type AutoBranchingRoutesInfo = {
  allRoutes: {
    pathwayId: string;
    points: Point[];
    length: number;
    startPointCoords: Point;
    distanceToPathway: number;
  }[][];
  endpointCoords: Point;
  pointer: Point;
  defaultRouteType: { pathwayId: string } | 'orthogonal' | 'direct' | 'mix';
  lastPointAdder?: number;
};

@Injectable({
  providedIn: 'root',
})
export class AutoBranchingManager {
  readonly annotationsApi = inject(AnnotationsApi);
  readonly autoBranchingProcessor = inject(AutoBranchingProcessor);
  readonly lengthTakeoffProcessor = inject(LengthTakeoffProcessor);
  readonly sharedGraphicalTakeoffFacade = inject(SharedGraphicalTakeoffFacade);
  readonly sharedUserCompanySettingsApi = inject(SharedUserCompanySettingsApi);

  /*
   * Connect multiple start points to a single endpoint using auto-branching logic
   * @param startPointIds - Array of IDs for the start point annotations
   * @param endpointId - ID of the endpoint annotation
   * @param pointer - Optional pointer coordinates for UI auto routing branching display, if the pointer is not set then the connection is finalized immediately.
   */
  async connectPointsToEndpoint(startPointIds: string[], endpointId: string, pointer?: Point) {
    const { startPointsCoords, endpointCoords, pathways, avoidanceAreas } = this.getGeometryDataFromAnnotations(
      endpointId,
      startPointIds
    );

    const { allRoutes, smallestDistanceRoutes } = await this.autoBranchingProcessor.generateRoutesPerStartPoints(
      startPointsCoords,
      endpointCoords,
      pathways,
      avoidanceAreas
    );

    const lastPointAdder = this.getLastPointAdder(endpointId);

    this.lengthTakeoffProcessor.createGroup(
      smallestDistanceRoutes.map((x) => x.points),
      { lastPointAdder }
    );

    if (pointer) {
      this.sharedGraphicalTakeoffFacade.setAutoBranchingRoutesInfo({
        allRoutes,
        endpointCoords,
        pointer,
        defaultRouteType: this.readRouteType(smallestDistanceRoutes),
        lastPointAdder,
      });
    } else {
      this.lengthTakeoffProcessor.saveAnyPendingGroups();
    }
  }

  private readRouteType(
    routes: {
      pathwayId: string;
      points: Point[];
      length: number;
      startPointCoords: Point;
      distanceToPathway: number;
    }[]
  ): AutoBranchingRoutesInfo['defaultRouteType'] {
    const firstPathwayId = routes[0].pathwayId;

    const isMix = routes.some((route) => route.pathwayId !== firstPathwayId);
    if (isMix) {
      return 'mix';
    }

    if (!firstPathwayId) {
      return 'orthogonal';
    }

    return { pathwayId: firstPathwayId };
  }

  private getGeometryDataFromAnnotations(endpointId: string, startPointIds: string[]) {
    const startPointsCoords: Point[] = [];
    let endpointCoords: Point;
    const pathways: { id: string; segments: { start: Point; end: Point }[] }[] = [];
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
            segments: this.getPathwaySegments(group.annotations as PathwayAnnotation[]),
          });
          break;
        }

        case AnnotationGroupType.avoidanceArea: {
          (group as AvoidanceAreaAnnotationGroup).annotations.forEach((annotation) => {
            avoidanceAreas.push(annotation.points);
          });
          break;
        }
      }
    });
    return { startPointsCoords, endpointCoords, pathways, avoidanceAreas };
  }

  private getPathwaySegments(annotations: PathwayAnnotation[]) {
    const segments: { start: Point; end: Point }[] = [];

    const lines = annotations.filter((annotation) => annotation.type === AnnotationType.line);
    const circles = annotations.filter((annotation) => annotation.type === AnnotationType.circle);

    lines.forEach((line) => {
      const lineId = line.id;
      const circleStart = circles.find((circle) =>
        circle.connectionIds.find((con) => con.attach === 'start' && con.lineId === lineId)
      );
      const circleEnd = circles.find((circle) =>
        circle.connectionIds.find((con) => con.attach === 'end' && con.lineId === lineId)
      );

      if (circleStart && circleEnd) {
        segments.push({
          start: { x: circleStart.left, y: circleStart.top },
          end: { x: circleEnd.left, y: circleEnd.top },
        });
      }
    });

    return segments;
  }

  private getLastPointAdder(endpointId: string): number | undefined {
    if (this.sharedUserCompanySettingsApi.canvasSettings().verticalLength !== verticalLength.adder) {
      return undefined;
    }

    for (const group of this.annotationsApi.annotationGroups()) {
      for (const annotation of group.annotations) {
        if (
          annotation.id === endpointId &&
          (annotation.groupType === AnnotationGroupType.manualCountTakeoff ||
            annotation.groupType === AnnotationGroupType.autoCountTakeoff)
        ) {
          return annotation.endPoint?.adder;
        }
      }
    }
    return undefined;
  }
}
