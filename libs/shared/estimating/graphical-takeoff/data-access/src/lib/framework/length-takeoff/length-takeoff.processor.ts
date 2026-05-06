import { inject, Injectable, signal } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  FabricAnnotation,
  FabricLengthTakeoffAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  ObjectConnection,
  Point,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import Calculate from '../core/calculate';
import Connection from '../core/connection';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';

@Injectable({
  providedIn: 'root',
})
export class LengthTakeoffProcessor {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly calculate = inject(Calculate);
  private readonly connection = inject(Connection);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);
  private readonly objectFactory = inject(ObjectFactory);
  private readonly utilities = inject(Utilities);

  private readonly pendingAnnotationGroups = signal<AnnotationGroup[]>([]);

  createGroup(pointsArr: Point[][], options: { lastPointAdder: number }) {
    const circlesAndLines = this.createFromPoints(pointsArr, options);
    this.save(circlesAndLines);
  }

  saveAnyPendingGroups() {
    this.pendingAnnotationGroups().forEach((group) => {
      this.annotationsApi.commitPendingAnnotationGroupById(group.id);
    });

    this.pendingAnnotationGroups().splice(0, this.pendingAnnotationGroups().length);
  }

  private createFromPoints(pointsArr: Point[][], { lastPointAdder }: { lastPointAdder: number }) {
    const groupId = ObjectUtils.generateGuid();

    let line: FabricLengthTakeoffLineAnnotation;
    const circlesAndLines: FabricLengthTakeoffAnnotation[] = [];
    let previousPointsOrdinal = -1;

    pointsArr.forEach((points, arrIndex) => {
      for (let index = 0; index < points.length; index++) {
        const currentPoint = points[index];

        const circle = this.objectFactory.buildCircle(
          {},
          currentPoint.x,
          currentPoint.y
        ) as FabricLengthTakeoffCircleAnnotation;
        circle.groupId = groupId;
        circle.groupType = AnnotationGroupType.lengthTakeoff;
        circle.ordinal = previousPointsOrdinal + 1 + index * 2;

        const isLastPoint = index === points.length - 1;
        circle.counted = isLastPoint;
        if (isLastPoint) {
          circle.adder = lastPointAdder;
        }

        this.utilities.setObjectSpecialStyle(circle);
        this.utilities.setObjectSelectionBehavior(circle);

        circlesAndLines.push(circle);

        // connect to previous line if not first point
        if (line) {
          this.attachTo('end', circle, line);
          line = undefined;
        }

        // create and connect to next line if not last point
        if (index !== points.length - 1 || arrIndex !== pointsArr.length - 1) {
          const nextPoint = points[index + 1] || pointsArr[arrIndex + 1][0];
          const linePoints = [currentPoint.x, currentPoint.y, nextPoint.x, nextPoint.y];

          line = this.objectFactory.buildLine({}, linePoints) as FabricLengthTakeoffLineAnnotation;
          line.groupId = groupId;
          line.groupType = AnnotationGroupType.lengthTakeoff;
          line.ordinal = previousPointsOrdinal + 1 + index * 2 + 1;
          line.counted = index !== points.length - 1; // if the line is connecting to the next array of points, then it is uncounted (disconnected)

          const { length, rawLength } = this.calculate.getScaledLineLengths(line);
          line.length = length;
          line.rawLength = rawLength;

          this.utilities.setObjectSpecialStyle(line);
          this.utilities.setObjectSelectionBehavior(line);

          circlesAndLines.push(line);

          this.attachTo('start', circle, line);
        }
      }
      previousPointsOrdinal = circlesAndLines[circlesAndLines.length - 1].ordinal;
    });

    return circlesAndLines;
  }

  private attachTo(
    attach: 'start' | 'end',
    circle: FabricLengthTakeoffCircleAnnotation,
    line: FabricLengthTakeoffLineAnnotation
  ) {
    const connections: ObjectConnection[] = [{ attach, line }];
    this.connection.connect(circle, connections);
  }

  private save(circlesAndLines: FabricAnnotation[]) {
    const annotationGroupsFromFabric = this.fabricAnnotationConverter.toAnnotationGroups(circlesAndLines);

    const pendingAnnotationGroupsIds = this.pendingAnnotationGroups().map((group) => group.id);
    this.annotationsApi.discardPendingAnnotationGroups(pendingAnnotationGroupsIds);
    this.pendingAnnotationGroups().splice(0, this.pendingAnnotationGroups().length);

    this.annotationsApi.setPendingAnnotationGroups(annotationGroupsFromFabric);
    this.pendingAnnotationGroups().push(annotationGroupsFromFabric[0]);
  }
}
