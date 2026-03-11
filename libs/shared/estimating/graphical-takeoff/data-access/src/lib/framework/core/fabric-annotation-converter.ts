import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  AreaTakeoffAnnotation,
  AreaTakeoffAnnotationGroup,
  ArrowAnnotation,
  ArrowAnnotationGroup,
  ArrowCircleAnnotation,
  ArrowLineAnnotation,
  ArrowTriangleAnnotation,
  AutoCountTakeoffAnnotation,
  AutoCountTakeoffAnnotationGroup,
  AvoidanceAreaAnnotation,
  AvoidanceAreaAnnotationGroup,
  CircleAnnotation,
  CircleAnnotationGroup,
  DimensionAnnotation,
  DimensionAnnotationGroup,
  DimensionLineAnnotation,
  DimensionVertexAnnotation,
  FreehandHighlighterAnnotation,
  FreehandHighlighterAnnotationGroup,
  ImageAnnotation,
  ImageAnnotationGroup,
  LengthTakeoffAnnotation,
  LengthTakeoffAnnotationGroup,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
  LineHighlighterAnnotation,
  LineHighlighterAnnotationGroup,
  LineHighlighterCircleAnnotation,
  LineHighlighterLineAnnotation,
  LinkedViewAnnotation,
  LinkedViewAnnotationGroup,
  ManualCountTakeoffAnnotation,
  ManualCountTakeoffAnnotationGroup,
  NoteAnnotation,
  NoteAnnotationGroup,
  PathwayAnnotation,
  PathwayAnnotationGroup,
  PathwayCircleAnnotation,
  PathwayLineAnnotation,
  PenAnnotation,
  PenAnnotationGroup,
  PolygonAnnotation,
  PolygonAnnotationGroup,
  PolygonWorkspaceAnnotation,
  PolygonWorkspaceAnnotationGroup,
  RectangleAnnotation,
  RectangleAnnotationGroup,
  RectangularWorkspaceAnnotation,
  RectangularWorkspaceAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, LinePatternProvider } from '@hcworkspace/shared/estimating/annotations/util';
import {
  FabricAnnotation,
  FabricAreaTakeoffAnnotation,
  FabricArrowAnnotation,
  FabricArrowCircleAnnotation,
  FabricArrowLineAnnotation,
  FabricArrowTriangleAnnotation,
  FabricAutoCountTakeoffAnnotation,
  FabricAvoidanceAreaAnnotation,
  FabricCircleAnnotation,
  FabricDimensionAnnotation,
  FabricDimensionLineAnnotation,
  FabricDimensionVertexAnnotation,
  FabricFreehandHighlighterAnnotation,
  FabricImageAnnotation,
  FabricLengthTakeoffAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  FabricLineHighlighterAnnotation,
  FabricLinkedViewAnnotation,
  FabricManualCountTakeoffAnnotation,
  FabricNoteAnnotation,
  FabricPathwayAnnotation,
  FabricPenAnnotation,
  FabricPolygonAnnotation,
  FabricPolygonWorkspaceAnnotation,
  FabricRectangleAnnotation,
  FabricRectangularWorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import {
  IAmorphousVertexOptions,
  ICircleOptions,
  IConnectImageOptions,
  ILineOptions,
  IPathOptions,
  IPolygonWorkspaceOptions,
  IPolylineOptions,
  IRectangleWorkspaceOptions,
  IRectOptions,
  ITextboxOptions,
  ITriangleOptions,
} from 'fabric/fabric-impl';
import { FabricAnnotationProperties } from 'libs/shared/estimating/graphical-takeoff/model/src/lib/fabric-objects/common/fabric.common-group-props';
import { cloneDeep, groupBy } from 'lodash';

@Injectable({
  providedIn: 'root',
})
export class FabricAnnotationConverter {
  constructor(
    private logger: Logger,
    private annotationObjectInfo: AnnotationObjectInfo
  ) {}

  fromAnnotationGroups(annotationGroups: AnnotationGroup[]): FabricAnnotation[] {
    return flatArray<FabricAnnotation>(
      annotationGroups.map((group) => {
        switch (group.annotations[0].groupType) {
          case AnnotationGroupType.areaTakeoff: {
            return [this.fromAreaTakeoffAnnotationGroup(group as AreaTakeoffAnnotationGroup)];
          }
          case AnnotationGroupType.avoidanceArea: {
            return [this.fromAvoidanceAreaAnnotationGroup(group as AvoidanceAreaAnnotationGroup)];
          }
          case AnnotationGroupType.arrow: {
            return this.fromArrowAnnotationGroup(group as ArrowAnnotationGroup);
          }
          case AnnotationGroupType.autoCountTakeoff: {
            return this.fromAutoCountTakeoffAnnotationGroup(group as AutoCountTakeoffAnnotationGroup);
          }
          case AnnotationGroupType.circle: {
            return [this.fromCircleAnnotationGroup(group as CircleAnnotationGroup)];
          }
          case AnnotationGroupType.dimension: {
            return this.fromDimensionAnnotationGroup(group as DimensionAnnotationGroup);
          }
          case AnnotationGroupType.freehandHighlighter: {
            return this.fromFreehandHighlighterAnnotationGroup(group as FreehandHighlighterAnnotationGroup);
          }
          case AnnotationGroupType.image: {
            return [this.fromImageAnnotationGroup(group as ImageAnnotationGroup)];
          }
          case AnnotationGroupType.lengthTakeoff: {
            return this.fromLengthTakeoffAnnotationGroup(group as LengthTakeoffAnnotationGroup);
          }
          case AnnotationGroupType.lineHighlighter: {
            return this.fromLineHighlighterAnnotationGroup(group as LineHighlighterAnnotationGroup);
          }
          case AnnotationGroupType.linkedView: {
            return [this.fromLinkedViewAnnotationGroup(group as LinkedViewAnnotationGroup)];
          }
          case AnnotationGroupType.manualCountTakeoff: {
            return this.fromManualCountTakeoffAnnotationGroup(group as ManualCountTakeoffAnnotationGroup);
          }
          case AnnotationGroupType.note: {
            return this.fromNoteAnnotationGroup(group as NoteAnnotationGroup);
          }
          case AnnotationGroupType.pathway: {
            return this.fromPathwayAnnotationGroup(group as PathwayAnnotationGroup);
          }
          case AnnotationGroupType.pen: {
            return this.fromPenAnnotationGroup(group as PenAnnotationGroup);
          }
          case AnnotationGroupType.polygon: {
            return [this.fromPolygonAnnotationGroup(group as PolygonAnnotationGroup)];
          }
          case AnnotationGroupType.polygonWorkspace: {
            return [this.fromPolygonWorkspaceAnnotationGroup(group as PolygonWorkspaceAnnotationGroup)];
          }
          case AnnotationGroupType.rectangle: {
            return [this.fromRectangleAnnotationGroup(group as RectangleAnnotationGroup)];
          }
          case AnnotationGroupType.rectangularWorkspace: {
            return [this.fromRectangularWorkspaceAnnotationGroup(group as RectangularWorkspaceAnnotationGroup)];
          }
          default: {
            this.logger.error(`Unsupported annotation group type for conversion: ${group.annotations[0]['groupType']}`);
            return [];
          }
        }
      })
    );
  }

  toAnnotationGroups(objects: FabricAnnotation[]): AnnotationGroup[] {
    if (!objects || objects.length === 0) {
      return [];
    }

    const groups = groupBy(objects, 'groupId');
    const results: AnnotationGroup[] = [];

    Object.values(groups).forEach((fabricGroup) => {
      if (fabricGroup.length === 0) {
        return;
      }
      if (!fabricGroup[0].groupId) {
        this.logger.error(
          'Encountered fabric annotation without groupId during toAnnotationGroups conversion',
          fabricGroup
        );
        return;
      }
      const first = fabricGroup[0];
      switch (first.groupType) {
        // Single-object group types
        case AnnotationGroupType.areaTakeoff: {
          if (fabricGroup.length !== 1) {
            this.logger.error(
              `Expected exactly one fabric area takeoff for groupId ${first.groupId}, found ${fabricGroup.length}`
            );
            break;
          }

          results.push(this.toAreaTakeoffAnnotationGroup(fabricGroup[0] as FabricAreaTakeoffAnnotation));
          break;
        }
        case AnnotationGroupType.avoidanceArea: {
          if (fabricGroup.length !== 1) {
            this.logger.error(
              `Expected exactly one fabric avoidance area for groupId ${first.groupId}, found ${fabricGroup.length}`
            );
            break;
          }
          results.push(this.toAvoidanceAreaAnnotationGroup(fabricGroup[0] as FabricAvoidanceAreaAnnotation));
          break;
        }
        case AnnotationGroupType.circle: {
          if (fabricGroup.length !== 1) {
            this.logger.error(
              `Expected exactly one fabric circle for groupId ${first.groupId}, found ${fabricGroup.length}`
            );
            break;
          }
          results.push(this.toCircleAnnotationGroup(fabricGroup[0] as FabricCircleAnnotation));
          break;
        }
        case AnnotationGroupType.image: {
          if (fabricGroup.length !== 1) {
            this.logger.error(
              `Expected exactly one fabric image for groupId ${first.groupId}, found ${fabricGroup.length}`
            );
            break;
          }
          results.push(this.toImageAnnotationGroup(fabricGroup[0] as FabricImageAnnotation));
          break;
        }
        case AnnotationGroupType.linkedView: {
          if (fabricGroup.length !== 1) {
            this.logger.error(
              `Expected exactly one fabric linked view for groupId ${first.groupId}, found ${fabricGroup.length}`
            );
            break;
          }
          results.push(this.toLinkedViewAnnotationGroup(fabricGroup[0] as FabricLinkedViewAnnotation));
          break;
        }
        case AnnotationGroupType.polygon: {
          if (fabricGroup.length !== 1) {
            this.logger.error(
              `Expected exactly one fabric polygon for groupId ${first.groupId}, found ${fabricGroup.length}`
            );
            break;
          }
          results.push(this.toPolygonAnnotationGroup(fabricGroup[0] as FabricPolygonAnnotation));
          break;
        }
        case AnnotationGroupType.polygonWorkspace: {
          if (fabricGroup.length !== 1) {
            this.logger.error(
              `Expected exactly one polygon workspace for groupId ${first.groupId}, found ${fabricGroup.length}`
            );
            break;
          }
          results.push(this.toPolygonWorkspaceAnnotationGroup(fabricGroup[0] as FabricPolygonWorkspaceAnnotation));
          break;
        }
        case AnnotationGroupType.rectangle: {
          if (fabricGroup.length !== 1) {
            this.logger.error(
              `Expected exactly one fabric rectangle for groupId ${first.groupId}, found ${fabricGroup.length}`
            );
            break;
          }
          results.push(this.toRectangleAnnotationGroup(fabricGroup[0] as FabricRectangleAnnotation));
          break;
        }
        case AnnotationGroupType.rectangularWorkspace: {
          if (fabricGroup.length !== 1) {
            this.logger.error(
              `Expected exactly one rectangular workspace for groupId ${first.groupId}, found ${fabricGroup.length}`
            );
            break;
          }
          results.push(
            this.toRectangularWorkspaceAnnotationGroup(fabricGroup[0] as FabricRectangularWorkspaceAnnotation)
          );
          break;
        }
        // Multi-object group types
        case AnnotationGroupType.arrow: {
          results.push(this.toArrowAnnotationGroup(fabricGroup as FabricArrowAnnotation[]));
          break;
        }
        case AnnotationGroupType.autoCountTakeoff: {
          results.push(this.toAutoCountTakeoffAnnotationGroup(fabricGroup as FabricAutoCountTakeoffAnnotation[]));
          break;
        }
        case AnnotationGroupType.dimension: {
          results.push(this.toDimensionAnnotationGroup(fabricGroup as FabricDimensionAnnotation[]));
          break;
        }
        case AnnotationGroupType.lengthTakeoff: {
          results.push(this.toLengthTakeoffAnnotationGroup(fabricGroup as FabricLengthTakeoffAnnotation[]));
          break;
        }
        case AnnotationGroupType.manualCountTakeoff: {
          results.push(this.toManualCountTakeoffAnnotationGroup(fabricGroup as FabricManualCountTakeoffAnnotation[]));
          break;
        }
        case AnnotationGroupType.note: {
          results.push(this.toNoteAnnotationGroup(fabricGroup as FabricNoteAnnotation[]));
          break;
        }
        case AnnotationGroupType.pathway: {
          results.push(this.toPathwayAnnotationGroup(fabricGroup as FabricPathwayAnnotation[]));
          break;
        }
        case AnnotationGroupType.freehandHighlighter: {
          results.push(this.toFreehandHighlighterAnnotationGroup(fabricGroup as FabricFreehandHighlighterAnnotation[]));
          break;
        }
        case AnnotationGroupType.lineHighlighter: {
          results.push(this.toLineHighlighterAnnotationGroup(fabricGroup as FabricLineHighlighterAnnotation[]));
          break;
        }
        case AnnotationGroupType.pen: {
          results.push(this.toPenAnnotationGroup(fabricGroup as FabricPenAnnotation[]));
          break;
        }
        default: {
          this.logger.error(`Unsupported annotation group type for conversion: ${first['groupType']}`);
          break;
        }
      }
    });

    return results;
  }

  private fromAreaTakeoffAnnotationGroup(group: AreaTakeoffAnnotationGroup): FabricAreaTakeoffAnnotation {
    const annotation = group.annotations[0];

    const props: PropertiesFromAnnotation<AreaTakeoffAnnotation, IPolylineOptions, 'points' | 'type'> = {
      fabricProperties: {
        angle: annotation.angle,
        height: annotation.height,
        left: annotation.left,
        opacity: annotation.opacity,
        originX: annotation.originX,
        originY: annotation.originY,
        scaleX: annotation.scaleX,
        scaleY: annotation.scaleY,
        strokeWidth: annotation.strokeWidth,
        top: annotation.top,
        visible: annotation.visible,
        width: annotation.width,
      },
      annotationProperties: {
        area: annotation.area,
        baseFill: annotation.baseFill,
        baseStroke: annotation.baseStroke,
        baseStrokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
        baseVertexStroke: annotation.baseVertexStroke,
        counted: annotation.counted,
        customDescription: group.customDescription,
        description: group.description,
        detailScaleMultiplier: group.detailScaleMultiplier,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.areaTakeoff,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        length: annotation.length,
        locked: annotation.locked,
        order: group.order,
        rawLength: annotation.rawLength,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        takeoffId: annotation.takeoffId,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
        workspaceId: group.workspaceId,
      },
    };

    const polygonPoints = annotation.points.map((p) => new fabric.Point(p.x, p.y));
    const result = new fabric.Polygon(polygonPoints, props.fabricProperties) as FabricAreaTakeoffAnnotation;

    Object.assign(result, props.annotationProperties);
    return result;
  }

  private toAreaTakeoffAnnotationGroup(obj: FabricAreaTakeoffAnnotation): AreaTakeoffAnnotationGroup {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

    const annotations: Required<AreaTakeoffAnnotation>[] = [
      {
        angle: obj.angle,
        area: obj.area,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseStrokeDashArray: cloneDeep(obj.baseStrokeDashArray),
        baseVertexStroke: obj.baseVertexStroke,
        counted: obj.counted,
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.areaTakeoff,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        length: obj.length,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        points: obj.points.map((p) => ({ x: p.x, y: p.y })),
        rawLength: obj.rawLength,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        takeoffId: obj.takeoffId,
        top: absoluteCoords.top,
        type: AnnotationType.polygon,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      },
    ];

    return {
      customDescription: obj.customDescription,
      description: obj.description,
      detailScaleMultiplier: obj.detailScaleMultiplier,
      drawingId: obj.drawingId,
      estimateId: obj.estimateId,
      estimateLineItemId: obj.takeoffId,
      id: obj.groupId,
      order: obj.order,
      subJobId: obj.subJobId,
      user: { id: obj.userId, name: obj.userName },
      workspaceId: obj.workspaceId,
      annotations,
    };
  }

  private fromAvoidanceAreaAnnotationGroup(group: AvoidanceAreaAnnotationGroup): FabricAvoidanceAreaAnnotation {
    const annotation = group.annotations[0];

    const props: PropertiesFromAnnotation<AvoidanceAreaAnnotation, IPolygonWorkspaceOptions, 'points'> = {
      fabricProperties: {
        angle: annotation.angle,
        height: annotation.height,
        left: annotation.left,
        opacity: annotation.opacity,
        originX: annotation.originX,
        originY: annotation.originY,
        scaleX: annotation.scaleX,
        scaleY: annotation.scaleY,
        strokeWidth: annotation.strokeWidth,
        top: annotation.top,
        type: AnnotationType.avoidanceArea,
        visible: annotation.visible,
        width: annotation.width,
      },
      annotationProperties: {
        baseFill: annotation.baseFill,
        baseStroke: annotation.baseStroke,
        baseStrokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
        baseVertexStroke: annotation.baseVertexStroke,
        customDescription: group.customDescription,
        detailScaleMultiplier: group.detailScaleMultiplier,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.avoidanceArea,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        locked: annotation.locked,
        order: group.order,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
        workspaceId: group.workspaceId,
      },
    };
    const polygonPoints = annotation.points.map((p) => new fabric.Point(p.x, p.y));
    const result = new fabric.AvoidanceArea(polygonPoints, props.fabricProperties) as FabricAvoidanceAreaAnnotation;
    Object.assign(result, props.annotationProperties);
    return result;
  }

  private toAvoidanceAreaAnnotationGroup(obj: FabricAvoidanceAreaAnnotation): AvoidanceAreaAnnotationGroup {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

    const annotations: Required<AvoidanceAreaAnnotation>[] = [
      {
        angle: obj.angle,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseStrokeDashArray: cloneDeep(obj.baseStrokeDashArray),
        baseVertexStroke: obj.baseVertexStroke,
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.avoidanceArea,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        points: obj.points.map((p) => ({ x: p.x, y: p.y })),
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.avoidanceArea,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      },
    ];
    return {
      customDescription: obj.customDescription,
      detailScaleMultiplier: obj.detailScaleMultiplier,
      drawingId: obj.drawingId,
      estimateId: obj.estimateId,
      id: obj.groupId,
      order: obj.order,
      subJobId: obj.subJobId,
      user: { id: obj.userId, name: obj.userName },
      workspaceId: obj.workspaceId,
      annotations,
    };
  }

  private fromArrowAnnotationGroup(group: ArrowAnnotationGroup): FabricArrowAnnotation[] {
    return group.annotations.map((annotation) => {
      switch (annotation.type) {
        case AnnotationType.triangle: {
          const props: PropertiesFromAnnotation<ArrowTriangleAnnotation, ITriangleOptions, 'type'> = {
            fabricProperties: {
              angle: annotation.angle,
              height: annotation.height,
              left: annotation.left,
              opacity: annotation.opacity,
              originX: annotation.originX,
              originY: annotation.originY,
              scaleX: annotation.scaleX,
              scaleY: annotation.scaleY,
              strokeWidth: annotation.strokeWidth,
              top: annotation.top,
              visible: annotation.visible,
              width: annotation.width,
            },
            annotationProperties: {
              baseFill: annotation.baseFill,
              baseStroke: annotation.baseStroke,
              baseStrokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
              baseVertexStroke: annotation.baseVertexStroke,
              connectionIds: cloneDeep(annotation.connectionIds),
              detailScaleMultiplier: group.detailScaleMultiplier,
              drawingId: annotation.drawingId,
              estimateId: group.estimateId,
              groupId: annotation.groupId,
              groupType: AnnotationGroupType.arrow,
              hidden: annotation.hidden,
              id: annotation.id,
              isIsometric: annotation.isIsometric,
              layerId: annotation.layerId,
              locked: annotation.locked,
              order: group.order,
              ordinal: annotation.ordinal,
              styleId: annotation.styleId,
              subJobId: group.subJobId,
              userId: group.user?.id,
              userName: group.user?.name,
              version: annotation.version,
              workspaceId: group.workspaceId,
            },
          };

          const result = new fabric.Triangle(props.fabricProperties) as FabricArrowTriangleAnnotation;

          Object.assign(result, props.annotationProperties);
          return result;
        }
        case AnnotationType.line: {
          const props: PropertiesFromAnnotation<ArrowLineAnnotation, ILineOptions, 'x1' | 'y1' | 'x2' | 'y2' | 'type'> =
            {
              fabricProperties: {
                angle: annotation.angle,
                height: annotation.height,
                left: annotation.left,
                opacity: annotation.opacity,
                originX: annotation.originX,
                originY: annotation.originY,
                scaleX: annotation.scaleX,
                scaleY: annotation.scaleY,
                strokeWidth: annotation.strokeWidth,
                top: annotation.top,
                visible: annotation.visible,
                width: annotation.width,
              },
              annotationProperties: {
                baseStroke: annotation.baseStroke,
                baseStrokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
                detailScaleMultiplier: group.detailScaleMultiplier,
                drawingId: annotation.drawingId,
                estimateId: group.estimateId,
                groupId: annotation.groupId,
                groupType: AnnotationGroupType.arrow,
                hidden: annotation.hidden,
                id: annotation.id,
                isIsometric: annotation.isIsometric,
                layerId: annotation.layerId,
                length: annotation.length,
                locked: annotation.locked,
                order: group.order,
                ordinal: annotation.ordinal,
                styleId: annotation.styleId,
                subJobId: group.subJobId,
                userId: group.user?.id,
                userName: group.user?.name,
                version: annotation.version,
                workspaceId: group.workspaceId,
              },
            };

          const result = new fabric.Line(
            [annotation.x1, annotation.y1, annotation.x2, annotation.y2],
            props.fabricProperties
          ) as FabricArrowLineAnnotation;

          Object.assign(result, props.annotationProperties);
          return result;
        }
        default: {
          // circle variant
          const props: PropertiesFromAnnotation<ArrowCircleAnnotation, ICircleOptions, 'type'> = {
            fabricProperties: {
              angle: annotation.angle,
              height: annotation.height,
              left: annotation.left,
              opacity: annotation.opacity,
              originX: annotation.originX,
              originY: annotation.originY,
              radius: annotation.radius,
              scaleX: annotation.scaleX,
              scaleY: annotation.scaleY,
              strokeWidth: annotation.strokeWidth,
              top: annotation.top,
              visible: annotation.visible,
              width: annotation.width,
            },
            annotationProperties: {
              baseFill: annotation.baseFill,
              baseStroke: annotation.baseStroke,
              baseVertexStroke: annotation.baseVertexStroke,
              circleStyle: annotation.circleStyle,
              connectionIds: cloneDeep(annotation.connectionIds),
              detailScaleMultiplier: group.detailScaleMultiplier,
              drawingId: annotation.drawingId,
              estimateId: group.estimateId,
              groupId: annotation.groupId,
              groupType: AnnotationGroupType.arrow,
              hidden: annotation.hidden,
              id: annotation.id,
              isIsometric: annotation.isIsometric,
              layerId: annotation.layerId,
              locked: annotation.locked,
              order: group.order,
              ordinal: annotation.ordinal,
              styleId: annotation.styleId,
              subJobId: group.subJobId,
              symbolPointId: annotation.symbolPointId,
              userId: group.user?.id,
              userName: group.user?.name,
              version: annotation.version,
              workspaceId: group.workspaceId,
            },
          };

          const result = new fabric.Circle(props.fabricProperties) as FabricArrowCircleAnnotation;

          Object.assign(result, props.annotationProperties);
          return result;
        }
      }
    });
  }

  private toArrowAnnotationGroup(objects: FabricArrowAnnotation[]): ArrowAnnotationGroup {
    const firstAnnotation = objects[0];

    const annotations: Required<ArrowAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

      switch (obj.type) {
        case AnnotationType.triangle: {
          return {
            angle: obj.angle,
            baseFill: obj.baseFill,
            baseStroke: obj.baseStroke,
            baseStrokeDashArray: cloneDeep(obj.baseStrokeDashArray),
            baseVertexStroke: obj.baseVertexStroke,
            connectionIds: cloneDeep(obj.connectionIds),
            drawingId: obj.drawingId,
            groupId: obj.groupId,
            groupType: AnnotationGroupType.arrow,
            height: obj.height,
            hidden: obj.hidden,
            id: obj.id,
            isIsometric: obj.isIsometric,
            layerId: obj.layerId,
            left: absoluteCoords.left,
            locked: obj.locked,
            opacity: obj.opacity,
            ordinal: obj.ordinal,
            originX: obj.originX,
            originY: obj.originY,
            scaleX: obj.scaleX,
            scaleY: obj.scaleY,
            strokeWidth: obj.strokeWidth,
            styleId: obj.styleId,
            top: absoluteCoords.top,
            type: AnnotationType.triangle,
            version: obj.version,
            visible: obj.visible,
            width: obj.width,
          };
        }
        case AnnotationType.line: {
          return {
            angle: obj.angle,
            baseStroke: obj.baseStroke,
            baseStrokeDashArray: cloneDeep(obj.baseStrokeDashArray),
            drawingId: obj.drawingId,
            groupId: obj.groupId,
            groupType: AnnotationGroupType.arrow,
            height: obj.height,
            hidden: obj.hidden,
            id: obj.id,
            isIsometric: obj.isIsometric,
            layerId: obj.layerId,
            left: absoluteCoords.left,
            length: obj.length,
            locked: obj.locked,
            opacity: obj.opacity,
            ordinal: obj.ordinal,
            originX: obj.originX,
            originY: obj.originY,
            scaleX: obj.scaleX,
            scaleY: obj.scaleY,
            strokeWidth: obj.strokeWidth,
            styleId: obj.styleId,
            top: absoluteCoords.top,
            type: AnnotationType.line,
            version: obj.version,
            visible: obj.visible,
            width: obj.width,
            x1: obj.x1,
            x2: obj.x2,
            y1: obj.y1,
            y2: obj.y2,
          };
        }
        default: {
          return {
            angle: obj.angle,
            baseFill: obj.baseFill,
            baseStroke: obj.baseStroke,
            baseVertexStroke: obj.baseVertexStroke,
            circleStyle: obj.circleStyle,
            connectionIds: cloneDeep(obj.connectionIds),
            drawingId: obj.drawingId,
            groupId: obj.groupId,
            groupType: AnnotationGroupType.arrow,
            height: obj.height,
            hidden: obj.hidden,
            id: obj.id,
            isIsometric: obj.isIsometric,
            layerId: obj.layerId,
            left: absoluteCoords.left,
            locked: obj.locked,
            opacity: obj.opacity,
            ordinal: obj.ordinal,
            originX: obj.originX,
            originY: obj.originY,
            radius: obj.radius,
            scaleX: obj.scaleX,
            scaleY: obj.scaleY,
            strokeWidth: obj.strokeWidth,
            styleId: obj.styleId,
            symbolPointId: obj.symbolPointId,
            top: absoluteCoords.top,
            type: AnnotationType.circle,
            version: obj.version,
            visible: obj.visible,
            width: obj.width,
          };
        }
      }
    });
    return {
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      id: firstAnnotation.groupId,
      order: firstAnnotation.order,
      subJobId: firstAnnotation.subJobId,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromAutoCountTakeoffAnnotationGroup(
    group: AutoCountTakeoffAnnotationGroup
  ): FabricAutoCountTakeoffAnnotation[] {
    return group.annotations.map((annotation) => {
      const props: PropertiesFromAnnotation<AutoCountTakeoffAnnotation, ICircleOptions, 'type'> = {
        fabricProperties: {
          angle: annotation.angle,
          height: annotation.height,
          left: annotation.left,
          opacity: annotation.opacity,
          originX: annotation.originX,
          originY: annotation.originY,
          radius: annotation.radius,
          scaleX: annotation.scaleX,
          scaleY: annotation.scaleY,
          strokeWidth: annotation.strokeWidth,
          top: annotation.top,
          visible: annotation.visible,
          width: annotation.width,
        },
        annotationProperties: {
          area: annotation.area,
          baseFill: annotation.baseFill,
          baseStroke: annotation.baseStroke,
          baseVertexStroke: annotation.baseVertexStroke,
          circleStyle: annotation.circleStyle,
          counted: annotation.counted,
          customDescription: group.customDescription,
          description: group.description,
          detailScaleMultiplier: group.detailScaleMultiplier,
          drawingId: annotation.drawingId,
          endPoint: annotation.endPoint,
          estimateId: group.estimateId,
          groupId: annotation.groupId,
          groupType: AnnotationGroupType.autoCountTakeoff,
          hidden: annotation.hidden,
          id: annotation.id,
          isIsometric: annotation.isIsometric,
          layerId: annotation.layerId,
          length: annotation.length,
          locked: annotation.locked,
          order: group.order,
          ordinal: annotation.ordinal,
          pointText: annotation.pointText,
          pointTextBackground: annotation.pointTextBackground,
          pointTextColor: annotation.pointTextColor,
          sourceName: group.sourceName,
          styleId: annotation.styleId,
          subJobId: group.subJobId,
          symbolPointId: annotation.symbolPointId,
          takeoffId: annotation.takeoffId,
          userId: group.user?.id,
          userName: group.user?.name,
          version: annotation.version,
          workspaceId: group.workspaceId,
        },
      };
      const result = new fabric.Circle(props.fabricProperties) as FabricAutoCountTakeoffAnnotation;
      Object.assign(result, props.annotationProperties);
      return result;
    });
  }

  private toAutoCountTakeoffAnnotationGroup(
    objects: FabricAutoCountTakeoffAnnotation[]
  ): AutoCountTakeoffAnnotationGroup {
    const firstObject = objects[0];

    const annotations: Required<AutoCountTakeoffAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

      return {
        angle: obj.angle,
        area: obj.area,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseVertexStroke: obj.baseVertexStroke,
        circleStyle: obj.circleStyle,
        counted: obj.counted,
        drawingId: obj.drawingId,
        endPoint: obj.endPoint,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.autoCountTakeoff,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        length: obj.length,
        locked: obj.locked,
        opacity: obj.opacity,
        ordinal: obj.ordinal,
        originX: obj.originX,
        originY: obj.originY,
        pointText: obj.pointText,
        pointTextBackground: obj.pointTextBackground,
        pointTextColor: obj.pointTextColor,
        radius: obj.radius,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        symbolPointId: obj.symbolPointId,
        takeoffId: obj.takeoffId,
        top: absoluteCoords.top,
        type: AnnotationType.circle,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      };
    });

    return {
      customDescription: firstObject.customDescription,
      description: firstObject.description,
      detailScaleMultiplier: firstObject.detailScaleMultiplier,
      drawingId: firstObject.drawingId,
      estimateId: firstObject.estimateId,
      estimateLineItemId: firstObject.takeoffId,
      id: firstObject.groupId,
      order: firstObject.order,
      sourceName: firstObject.sourceName,
      subJobId: firstObject.subJobId,
      user: { id: firstObject.userId, name: firstObject.userName },
      workspaceId: firstObject.workspaceId,
      annotations,
    };
  }

  private fromCircleAnnotationGroup(group: CircleAnnotationGroup): FabricCircleAnnotation {
    const annotation = group.annotations[0];

    const props: PropertiesFromAnnotation<CircleAnnotation, ICircleOptions, 'type'> = {
      fabricProperties: {
        angle: annotation.angle,
        height: annotation.height,
        left: annotation.left,
        opacity: annotation.opacity,
        originX: annotation.originX,
        originY: annotation.originY,
        radius: annotation.radius,
        scaleX: annotation.scaleX,
        scaleY: annotation.scaleY,
        strokeWidth: annotation.strokeWidth,
        top: annotation.top,
        visible: annotation.visible,
        width: annotation.width,
      },
      annotationProperties: {
        area: annotation.area,
        baseFill: annotation.baseFill,
        baseStroke: annotation.baseStroke,
        baseVertexStroke: annotation.baseVertexStroke,
        detailScaleMultiplier: group.detailScaleMultiplier,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.circle,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        length: annotation.length,
        locked: annotation.locked,
        order: group.order,
        rawLength: annotation.rawLength,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
        workspaceId: group.workspaceId,
      },
    };

    const result = new fabric.Circle(props.fabricProperties) as FabricCircleAnnotation;

    Object.assign(result, props.annotationProperties);
    return result;
  }

  private toCircleAnnotationGroup(obj: FabricCircleAnnotation): CircleAnnotationGroup {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

    const annotations: Required<CircleAnnotation>[] = [
      {
        angle: obj.angle,
        area: obj.area,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseVertexStroke: obj.baseVertexStroke,
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.circle,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        length: obj.length,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        radius: obj.radius,
        rawLength: obj.rawLength,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.circle,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      },
    ];

    return {
      detailScaleMultiplier: obj.detailScaleMultiplier,
      drawingId: obj.drawingId,
      estimateId: obj.estimateId,
      id: obj.groupId,
      order: obj.order,
      subJobId: obj.subJobId,
      user: { id: obj.userId, name: obj.userName },
      workspaceId: obj.workspaceId,
      annotations,
    };
  }

  private fromDimensionAnnotationGroup(group: DimensionAnnotationGroup): FabricDimensionAnnotation[] {
    return group.annotations.map((annotation) => {
      if (annotation.type === AnnotationType.amorphousVertex) {
        const props: PropertiesFromAnnotation<DimensionVertexAnnotation, IAmorphousVertexOptions, 'type'> = {
          fabricProperties: {
            angle: annotation.angle,
            height: annotation.height,
            left: annotation.left,
            lineEnding: annotation.lineEnding,
            opacity: annotation.opacity,
            originX: annotation.originX,
            originY: annotation.originY,
            scaleX: annotation.scaleX,
            scaleY: annotation.scaleY,
            strokeWidth: annotation.strokeWidth,
            top: annotation.top,
            visible: annotation.visible,
            width: annotation.width,
          },
          annotationProperties: {
            baseStroke: annotation.baseStroke,
            connectionIds: cloneDeep(annotation.connectionIds),
            detailScaleMultiplier: group.detailScaleMultiplier,
            drawingId: annotation.drawingId,
            estimateId: group.estimateId,
            groupId: annotation.groupId,
            groupType: AnnotationGroupType.dimension,
            hidden: annotation.hidden,
            id: annotation.id,
            isIsometric: annotation.isIsometric,
            layerId: annotation.layerId,
            locked: annotation.locked,
            order: group.order,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            userId: group.user?.id,
            userName: group.user?.name,
            version: annotation.version,
            workspaceId: group.workspaceId,
          },
        };

        const result = new fabric.AmorphousVertex(props.fabricProperties) as FabricDimensionVertexAnnotation;
        Object.assign(result, props.annotationProperties);
        return result;
      } else {
        const props: PropertiesFromAnnotation<
          DimensionLineAnnotation,
          ILineOptions,
          'x1' | 'y1' | 'x2' | 'y2' | 'type'
        > = {
          fabricProperties: {
            angle: annotation.angle,
            height: annotation.height,
            left: annotation.left,
            opacity: annotation.opacity,
            originX: annotation.originX,
            originY: annotation.originY,
            scaleX: annotation.scaleX,
            scaleY: annotation.scaleY,
            strokeWidth: annotation.strokeWidth,
            top: annotation.top,
            visible: annotation.visible,
            width: annotation.width,
          },
          annotationProperties: {
            baseStroke: annotation.baseStroke,
            baseStrokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
            detailScaleMultiplier: group.detailScaleMultiplier,
            drawingId: annotation.drawingId,
            estimateId: group.estimateId,
            groupId: annotation.groupId,
            groupType: annotation.groupType,
            hidden: annotation.hidden,
            id: annotation.id,
            isIsometric: annotation.isIsometric,
            layerId: annotation.layerId,
            length: annotation.length,
            locked: annotation.locked,
            order: group.order,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            userId: group.user?.id,
            userName: group.user?.name,
            version: annotation.version,
            workspaceId: group.workspaceId,
          },
        };

        const result = new fabric.Line(
          [annotation.x1, annotation.y1, annotation.x2, annotation.y2],
          props.fabricProperties
        ) as FabricDimensionLineAnnotation;

        Object.assign(result, props.annotationProperties);
        return result;
      }
    });
  }

  private toDimensionAnnotationGroup(objects: FabricDimensionAnnotation[]): DimensionAnnotationGroup {
    const firstAnnotation = objects[0];

    const annotations: Required<DimensionAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

      if (obj.type === AnnotationType.amorphousVertex) {
        return {
          angle: obj.angle,
          baseStroke: obj.baseStroke,
          connectionIds: cloneDeep(obj.connectionIds),
          drawingId: obj.drawingId,
          groupId: obj.groupId,
          groupType: AnnotationGroupType.dimension,
          height: obj.height,
          hidden: obj.hidden,
          id: obj.id,
          isIsometric: obj.isIsometric,
          layerId: obj.layerId,
          left: absoluteCoords.left,
          lineEnding: obj.lineEnding,
          locked: obj.locked,
          opacity: obj.opacity,
          originX: obj.originX,
          originY: obj.originY,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          strokeWidth: obj.strokeWidth,
          styleId: obj.styleId,
          top: absoluteCoords.top,
          type: AnnotationType.amorphousVertex,
          version: obj.version,
          visible: obj.visible,
          width: obj.width,
        };
      }
      return {
        angle: obj.angle,
        baseStroke: obj.baseStroke,
        baseStrokeDashArray: cloneDeep(obj.baseStrokeDashArray),
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.dimension,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        length: obj.length,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.line,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
        x1: obj.x1,
        x2: obj.x2,
        y1: obj.y1,
        y2: obj.y2,
      };
    });

    return {
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      id: firstAnnotation.groupId,
      order: firstAnnotation.order,
      subJobId: firstAnnotation.subJobId,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromFreehandHighlighterAnnotationGroup(
    group: FreehandHighlighterAnnotationGroup
  ): FabricFreehandHighlighterAnnotation[] {
    return group.annotations.map((annotation) => {
      const props: PropertiesFromAnnotation<FreehandHighlighterAnnotation, IPathOptions, 'type' | 'path'> = {
        fabricProperties: {
          angle: annotation.angle,
          height: annotation.height,
          left: annotation.left,
          opacity: annotation.opacity,
          originX: annotation.originX,
          originY: annotation.originY,
          scaleX: annotation.scaleX,
          scaleY: annotation.scaleY,
          strokeLineCap: annotation.strokeLineCap,
          strokeWidth: annotation.strokeWidth,
          top: annotation.top,
          visible: annotation.visible,
          width: annotation.width,
        },
        annotationProperties: {
          baseStroke: annotation.baseStroke,
          detailScaleMultiplier: group.detailScaleMultiplier,
          drawingId: annotation.drawingId,
          estimateId: group.estimateId,
          groupId: annotation.groupId,
          groupType: AnnotationGroupType.freehandHighlighter,
          hidden: annotation.hidden,
          highlighterPath: annotation.highlighterPath,
          id: annotation.id,
          isIsometric: annotation.isIsometric,
          layerId: annotation.layerId,
          locked: annotation.locked,
          order: group.order,
          styleId: annotation.styleId,
          subJobId: group.subJobId,
          userId: group.user?.id,
          userName: group.user?.name,
          version: annotation.version,
          workspaceId: group.workspaceId,
        },
      };
      const result = new fabric.Path(
        JSON.parse(annotation.highlighterPath),
        props.fabricProperties
      ) as FabricFreehandHighlighterAnnotation;
      Object.assign(result, props.annotationProperties);
      return result;
    });
  }

  private toFreehandHighlighterAnnotationGroup(
    objects: FabricFreehandHighlighterAnnotation[]
  ): FreehandHighlighterAnnotationGroup {
    const firstAnnotation = objects[0];

    const annotations: Required<FreehandHighlighterAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);
      return {
        angle: obj.angle,
        baseStroke: obj.baseStroke,
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.freehandHighlighter,
        height: obj.height,
        hidden: obj.hidden,
        highlighterPath: JSON.stringify(obj.path),
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeLineCap: obj.strokeLineCap,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.path,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      };
    });

    return {
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      id: firstAnnotation.groupId,
      order: firstAnnotation.order,
      subJobId: firstAnnotation.subJobId,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromImageAnnotationGroup(group: ImageAnnotationGroup): FabricImageAnnotation {
    const annotation = group.annotations[0];

    const props: PropertiesFromAnnotation<ImageAnnotation, IConnectImageOptions, 'type'> = {
      fabricProperties: {
        angle: annotation.angle,
        connectFileId: annotation.connectFileId,
        height: annotation.height,
        left: annotation.left,
        opacity: annotation.opacity,
        originX: annotation.originX,
        originY: annotation.originY,
        scaleX: annotation.scaleX,
        scaleY: annotation.scaleY,
        strokeWidth: annotation.strokeWidth,
        top: annotation.top,
        visible: annotation.visible,
        width: annotation.width,
      },
      annotationProperties: {
        baseStroke: annotation.baseStroke,
        detailScaleMultiplier: group.detailScaleMultiplier,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.image,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        locked: annotation.locked,
        order: group.order,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
        workspaceId: group.workspaceId,
      },
    };

    const result = new fabric.ConnectImage(props.fabricProperties) as FabricImageAnnotation;

    Object.assign(result, props.annotationProperties);
    return result;
  }

  private toImageAnnotationGroup(objects: FabricImageAnnotation): ImageAnnotationGroup {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(objects);

    const annotations: Required<ImageAnnotation>[] = [
      {
        angle: objects.angle,
        drawingId: objects.drawingId,
        groupId: objects.groupId,
        groupType: AnnotationGroupType.image,
        height: objects.height,
        hidden: objects.hidden,
        id: objects.id,
        isIsometric: objects.isIsometric,
        layerId: objects.layerId,
        left: absoluteCoords.left,
        locked: objects.locked,
        opacity: objects.opacity,
        originX: objects.originX,
        originY: objects.originY,
        scaleX: objects.scaleX,
        scaleY: objects.scaleY,
        baseStroke: objects.baseStroke,
        connectFileId: objects.connectFileId,
        strokeWidth: objects.strokeWidth,
        styleId: objects.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.connectImage,
        version: objects.version,
        visible: objects.visible,
        width: objects.width,
      },
    ];

    return {
      detailScaleMultiplier: objects.detailScaleMultiplier,
      drawingId: objects.drawingId,
      estimateId: objects.estimateId,
      id: objects.groupId,
      order: objects.order,
      subJobId: objects.subJobId,
      user: { id: objects.userId, name: objects.userName },
      workspaceId: objects.workspaceId,
      annotations,
    };
  }

  private fromLengthTakeoffAnnotationGroup(group: LengthTakeoffAnnotationGroup): FabricLengthTakeoffAnnotation[] {
    return group.annotations.map((annotation) => {
      if (annotation.type === AnnotationType.circle) {
        const props: PropertiesFromAnnotation<LengthTakeoffCircleAnnotation, ICircleOptions, 'type'> = {
          fabricProperties: {
            angle: annotation.angle,
            height: annotation.height,
            left: annotation.left,
            opacity: annotation.opacity,
            originX: annotation.originX,
            originY: annotation.originY,
            radius: annotation.radius,
            scaleX: annotation.scaleX,
            scaleY: annotation.scaleY,
            strokeWidth: annotation.strokeWidth,
            top: annotation.top,
            visible: annotation.visible,
            width: annotation.width,
          },
          annotationProperties: {
            adder: annotation.adder,
            baseFill: annotation.baseFill,
            baseStroke: annotation.baseStroke,
            baseVertexStroke: annotation.baseVertexStroke,
            circleStyle: annotation.circleStyle,
            connectionIds: cloneDeep(annotation.connectionIds),
            counted: annotation.counted,
            customDescription: group.customDescription,
            description: group.description,
            detailScaleMultiplier: group.detailScaleMultiplier,
            drawingId: annotation.drawingId,
            elevation: annotation.elevation,
            estimateId: group.estimateId,
            groupId: annotation.groupId,
            groupType: AnnotationGroupType.lengthTakeoff,
            hidden: annotation.hidden,
            id: annotation.id,
            isIsometric: annotation.isIsometric,
            layerId: annotation.layerId,
            length: annotation.length,
            locked: annotation.locked,
            multiDrawingLink: cloneDeep(annotation.multiDrawingLink),
            multiPageId: group.multiPageId,
            order: group.order,
            ordinal: annotation.ordinal,
            pointText: annotation.pointText,
            pointTextBackground: annotation.pointTextBackground,
            pointTextColor: annotation.pointTextColor,
            sourceName: group.sourceName,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            symbolPointId: annotation.symbolPointId,
            takeoffId: annotation.takeoffId,
            totalIsoLength: group.totalIsoLength,
            userId: group.user?.id,
            userName: group.user?.name,
            version: annotation.version,
            workspaceId: group.workspaceId,
          },
        };

        const result = new fabric.Circle(props.fabricProperties) as FabricLengthTakeoffCircleAnnotation;

        Object.assign(result, props.annotationProperties);
        return result;
      } else {
        const props: PropertiesFromAnnotation<
          LengthTakeoffLineAnnotation,
          ILineOptions,
          'x1' | 'y1' | 'x2' | 'y2' | 'type'
        > = {
          fabricProperties: {
            angle: annotation.angle,
            height: annotation.height,
            left: annotation.left,
            opacity: annotation.opacity,
            originX: annotation.originX,
            originY: annotation.originY,
            scaleX: annotation.scaleX,
            scaleY: annotation.scaleY,
            strokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
            strokeWidth: annotation.strokeWidth,
            top: annotation.top,
            visible: annotation.visible,
            width: annotation.width,
          },
          annotationProperties: {
            baseStroke: annotation.baseStroke,
            baseStrokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
            counted: annotation.counted,
            customDescription: group.customDescription,
            description: group.description,
            detailScaleMultiplier: group.detailScaleMultiplier,
            drawingId: annotation.drawingId,
            elevation: annotation.elevation,
            estimateId: group.estimateId,
            groupId: annotation.groupId,
            groupType: AnnotationGroupType.lengthTakeoff,
            hidden: annotation.hidden,
            id: annotation.id,
            isIsometric: annotation.isIsometric,
            layerId: annotation.layerId,
            length: annotation.length,
            linePattern: LinePatternProvider.getLinePatternFromStrokeDashArray(annotation.baseStrokeDashArray),
            locked: annotation.locked,
            multiPageId: group.multiPageId,
            order: group.order,
            ordinal: annotation.ordinal,
            rawLength: annotation.rawLength,
            sourceName: group.sourceName,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            takeoffId: annotation.takeoffId,
            totalIsoLength: group.totalIsoLength,
            userId: group.user?.id,
            userName: group.user?.name,
            version: annotation.version,
            workspaceId: group.workspaceId,
          },
        };

        const result = new fabric.Line(
          [annotation.x1, annotation.y1, annotation.x2, annotation.y2],
          props.fabricProperties
        ) as FabricLengthTakeoffLineAnnotation;

        Object.assign(result, props.annotationProperties);
        return result;
      }
    });
  }

  private toLengthTakeoffAnnotationGroup(objects: FabricLengthTakeoffAnnotation[]): LengthTakeoffAnnotationGroup {
    const firstAnnotation = objects[0];

    const annotations: Required<LengthTakeoffAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

      if (obj.type === AnnotationType.circle) {
        return {
          adder: obj.adder,
          angle: obj.angle,
          baseFill: obj.baseFill,
          baseStroke: obj.baseStroke,
          baseVertexStroke: obj.baseVertexStroke,
          circleStyle: obj.circleStyle,
          connectionIds: cloneDeep(obj.connectionIds),
          counted: obj.counted,
          drawingId: obj.drawingId,
          elevation: obj.elevation,
          groupId: obj.groupId,
          groupType: AnnotationGroupType.lengthTakeoff,
          height: obj.height,
          hidden: obj.hidden,
          id: obj.id,
          isIsometric: obj.isIsometric,
          layerId: obj.layerId,
          left: absoluteCoords.left,
          length: obj.length,
          locked: obj.locked,
          multiDrawingLink: cloneDeep(obj.multiDrawingLink),
          opacity: obj.opacity,
          ordinal: obj.ordinal,
          originX: obj.originX,
          originY: obj.originY,
          pointText: obj.pointText,
          pointTextBackground: obj.pointTextBackground,
          pointTextColor: obj.pointTextColor,
          radius: obj.radius,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          strokeWidth: obj.strokeWidth,
          styleId: obj.styleId,
          symbolPointId: obj.symbolPointId,
          takeoffId: obj.takeoffId,
          top: absoluteCoords.top,
          type: AnnotationType.circle,
          version: obj.version,
          visible: obj.visible,
          width: obj.width,
        };
      } else {
        return {
          angle: obj.angle,
          baseStroke: obj.baseStroke,
          baseStrokeDashArray: cloneDeep(obj.baseStrokeDashArray),
          counted: obj.counted,
          drawingId: obj.drawingId,
          elevation: obj.elevation,
          groupId: obj.groupId,
          groupType: AnnotationGroupType.lengthTakeoff,
          height: obj.height,
          hidden: obj.hidden,
          id: obj.id,
          isIsometric: obj.isIsometric,
          layerId: obj.layerId,
          left: absoluteCoords.left,
          length: obj.length,
          linePattern: LinePatternProvider.getLinePatternFromStrokeDashArray(obj.baseStrokeDashArray),
          locked: obj.locked,
          opacity: obj.opacity,
          ordinal: obj.ordinal,
          originX: obj.originX,
          originY: obj.originY,
          rawLength: obj.rawLength,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          strokeDashArray: cloneDeep(obj.baseStrokeDashArray),
          strokeWidth: obj.strokeWidth,
          styleId: obj.styleId,
          takeoffId: obj.takeoffId,
          top: absoluteCoords.top,
          type: AnnotationType.line,
          version: obj.version,
          visible: obj.visible,
          width: obj.width,
          x1: obj.x1,
          x2: obj.x2,
          y1: obj.y1,
          y2: obj.y2,
        };
      }
    });

    return {
      customDescription: firstAnnotation.customDescription,
      description: firstAnnotation.description,
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      estimateLineItemId: firstAnnotation.takeoffId,
      id: firstAnnotation.groupId,
      multiPageId: firstAnnotation.multiPageId,
      order: firstAnnotation.order,
      sourceName: firstAnnotation.sourceName,
      subJobId: firstAnnotation.subJobId,
      totalIsoLength: firstAnnotation.totalIsoLength,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromLineHighlighterAnnotationGroup(group: LineHighlighterAnnotationGroup): FabricLineHighlighterAnnotation[] {
    return group.annotations.map((annotation) => {
      if (annotation.type === AnnotationType.circle) {
        const props: PropertiesFromAnnotation<LineHighlighterCircleAnnotation, ICircleOptions, 'type'> = {
          fabricProperties: {
            angle: annotation.angle,
            height: annotation.height,
            left: annotation.left,
            opacity: annotation.opacity,
            originX: annotation.originX,
            originY: annotation.originY,
            radius: annotation.radius,
            scaleX: annotation.scaleX,
            scaleY: annotation.scaleY,
            strokeWidth: annotation.strokeWidth,
            top: annotation.top,
            visible: annotation.visible,
            width: annotation.width,
          },
          annotationProperties: {
            baseFill: annotation.baseFill,
            baseStroke: annotation.baseStroke,
            baseVertexStroke: annotation.baseVertexStroke,
            connectionIds: cloneDeep(annotation.connectionIds),
            detailScaleMultiplier: group.detailScaleMultiplier,
            drawingId: annotation.drawingId,
            estimateId: group.estimateId,
            groupId: annotation.groupId,
            groupType: AnnotationGroupType.lineHighlighter,
            hidden: annotation.hidden,
            id: annotation.id,
            isIsometric: annotation.isIsometric,
            layerId: annotation.layerId,
            locked: annotation.locked,
            order: group.order,
            ordinal: annotation.ordinal,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            userId: group.user?.id,
            userName: group.user?.name,
            version: annotation.version,
            workspaceId: group.workspaceId,
          },
        };
        const result = new fabric.Circle(props.fabricProperties) as FabricLineHighlighterAnnotation;
        Object.assign(result, props.annotationProperties);

        return result;
      } else if (annotation.type === AnnotationType.line) {
        const lineProps: PropertiesFromAnnotation<
          LineHighlighterLineAnnotation,
          ILineOptions,
          'type' | 'x1' | 'y1' | 'x2' | 'y2'
        > = {
          fabricProperties: {
            angle: annotation.angle,
            height: annotation.height,
            left: annotation.left,
            opacity: annotation.opacity,
            originX: annotation.originX,
            originY: annotation.originY,
            scaleX: annotation.scaleX,
            scaleY: annotation.scaleY,
            strokeWidth: annotation.strokeWidth,
            top: annotation.top,
            visible: annotation.visible,
            width: annotation.width,
          },
          annotationProperties: {
            baseStroke: annotation.baseStroke,
            detailScaleMultiplier: group.detailScaleMultiplier,
            drawingId: annotation.drawingId,
            estimateId: group.estimateId,
            groupId: annotation.groupId,
            groupType: AnnotationGroupType.lineHighlighter,
            hidden: annotation.hidden,
            id: annotation.id,
            isIsometric: annotation.isIsometric,
            layerId: annotation.layerId,
            length: annotation.length,
            locked: annotation.locked,
            order: group.order,
            ordinal: annotation.ordinal,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            userId: group.user?.id,
            userName: group.user?.name,
            version: annotation.version,
            workspaceId: group.workspaceId,
          },
        };
        const result = new fabric.Line(
          [annotation.x1, annotation.y1, annotation.x2, annotation.y2],
          lineProps.fabricProperties
        ) as FabricLineHighlighterAnnotation;
        Object.assign(result, lineProps.annotationProperties);
        return result;
      }
    });
  }

  private toLineHighlighterAnnotationGroup(objects: FabricLineHighlighterAnnotation[]): LineHighlighterAnnotationGroup {
    const firstAnnotation = objects[0];

    const annotations: Required<LineHighlighterAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);
      if (obj.type === AnnotationType.circle) {
        return {
          angle: obj.angle,
          baseFill: obj.baseFill,
          baseStroke: obj.baseStroke,
          baseVertexStroke: obj.baseVertexStroke,
          connectionIds: cloneDeep(obj.connectionIds),
          drawingId: obj.drawingId,
          groupId: obj.groupId,
          groupType: AnnotationGroupType.lineHighlighter,
          height: obj.height,
          hidden: obj.hidden,
          id: obj.id,
          isIsometric: obj.isIsometric,
          layerId: obj.layerId,
          left: absoluteCoords.left,
          locked: obj.locked,
          opacity: obj.opacity,
          ordinal: obj.ordinal,
          originX: obj.originX,
          originY: obj.originY,
          radius: obj.radius,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          strokeWidth: obj.strokeWidth,
          styleId: obj.styleId,
          top: absoluteCoords.top,
          type: obj.type,
          version: obj.version,
          visible: obj.visible,
          width: obj.width,
        };
      } else if (obj.type === AnnotationType.line) {
        return {
          angle: obj.angle,
          baseStroke: obj.baseStroke,
          drawingId: obj.drawingId,
          groupId: obj.groupId,
          groupType: AnnotationGroupType.lineHighlighter,
          height: obj.height,
          hidden: obj.hidden,
          id: obj.id,
          isIsometric: obj.isIsometric,
          layerId: obj.layerId,
          left: absoluteCoords.left,
          length: obj.length,
          locked: obj.locked,
          opacity: obj.opacity,
          ordinal: obj.ordinal,
          originX: obj.originX,
          originY: obj.originY,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          strokeWidth: obj.strokeWidth,
          styleId: obj.styleId,
          top: absoluteCoords.top,
          type: obj.type,
          version: obj.version,
          visible: obj.visible,
          width: obj.width,
          x1: obj.x1,
          x2: obj.x2,
          y1: obj.y1,
          y2: obj.y2,
        };
      }
    });

    return {
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      id: firstAnnotation.groupId,
      order: firstAnnotation.order,
      subJobId: firstAnnotation.subJobId,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromLinkedViewAnnotationGroup(group: LinkedViewAnnotationGroup): FabricLinkedViewAnnotation {
    const annotation = group.annotations[0];

    const props: PropertiesFromAnnotation<LinkedViewAnnotation, ICircleOptions, 'type'> = {
      fabricProperties: {
        angle: annotation.angle,
        height: annotation.height,
        left: annotation.left,
        opacity: annotation.opacity,
        originX: annotation.originX,
        originY: annotation.originY,
        radius: annotation.radius,
        scaleX: annotation.scaleX,
        scaleY: annotation.scaleY,
        strokeWidth: annotation.strokeWidth,
        top: annotation.top,
        visible: annotation.visible,
        width: annotation.width,
      },
      annotationProperties: {
        baseStroke: annotation.baseStroke,
        detailScaleMultiplier: group.detailScaleMultiplier,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.linkedView,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        linkedView: cloneDeep(annotation.linkedView),
        locked: annotation.locked,
        order: group.order,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
        workspaceId: group.workspaceId,
      },
    };

    const result = new fabric.LinkedView(props.fabricProperties) as FabricLinkedViewAnnotation;
    Object.assign(result, props.annotationProperties);
    return result;
  }

  toLinkedViewAnnotationGroup(obj: FabricLinkedViewAnnotation): LinkedViewAnnotationGroup {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);
    const annotations: Required<LinkedViewAnnotation>[] = [
      {
        angle: obj.angle,
        baseStroke: obj.baseStroke,
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.linkedView,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        linkedView: cloneDeep(obj.linkedView),
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        radius: obj.radius,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.linkedView,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      },
    ];

    return {
      detailScaleMultiplier: obj.detailScaleMultiplier,
      drawingId: obj.drawingId,
      estimateId: obj.estimateId,
      id: obj.groupId,
      order: obj.order,
      subJobId: obj.subJobId,
      user: { id: obj.userId, name: obj.userName },
      workspaceId: obj.workspaceId,
      annotations,
    };
  }

  private fromManualCountTakeoffAnnotationGroup(
    group: ManualCountTakeoffAnnotationGroup
  ): FabricManualCountTakeoffAnnotation[] {
    return group.annotations.map((obj) => {
      const props: PropertiesFromAnnotation<ManualCountTakeoffAnnotation, ICircleOptions, 'type'> = {
        fabricProperties: {
          angle: obj.angle,
          height: obj.height,
          left: obj.left,
          opacity: obj.opacity,
          originX: obj.originX,
          originY: obj.originY,
          radius: obj.radius,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          strokeWidth: obj.strokeWidth,
          top: obj.top,
          visible: obj.visible,
          width: obj.width,
        },
        annotationProperties: {
          area: obj.area,
          baseFill: obj.baseFill,
          baseStroke: obj.baseStroke,
          baseVertexStroke: obj.baseVertexStroke,
          circleStyle: obj.circleStyle,
          counted: obj.counted,
          customDescription: group.customDescription,
          description: group.description,
          detailScaleMultiplier: group.detailScaleMultiplier,
          drawingId: obj.drawingId,
          endPoint: obj.endPoint,
          estimateId: group.estimateId,
          groupId: obj.groupId,
          groupType: AnnotationGroupType.manualCountTakeoff,
          hidden: obj.hidden,
          id: obj.id,
          isIsometric: obj.isIsometric,
          layerId: obj.layerId,
          length: obj.length,
          locked: obj.locked,
          multiDrawingLink: cloneDeep(obj.multiDrawingLink),
          multiPageId: group.multiPageId,
          order: group.order,
          ordinal: obj.ordinal,
          pointText: obj.pointText,
          pointTextBackground: obj.pointTextBackground,
          pointTextColor: obj.pointTextColor,
          sourceName: group.sourceName,
          styleId: obj.styleId,
          subJobId: group.subJobId,
          symbolPointId: obj.symbolPointId,
          takeoffId: obj.takeoffId,
          userId: group.user?.id,
          userName: group.user?.name,
          version: obj.version,
          workspaceId: group.workspaceId,
        },
      };

      const result = new fabric.Circle(props.fabricProperties) as FabricManualCountTakeoffAnnotation;
      Object.assign(result, props.annotationProperties);
      return result;
    });
  }

  private toManualCountTakeoffAnnotationGroup(
    objects: FabricManualCountTakeoffAnnotation[]
  ): ManualCountTakeoffAnnotationGroup {
    const firstAnnotation = objects[0];

    const annotations: Required<ManualCountTakeoffAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);
      return {
        angle: obj.angle,
        area: obj.area,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseVertexStroke: obj.baseVertexStroke,
        circleStyle: obj.circleStyle,
        counted: obj.counted,
        drawingId: obj.drawingId,
        endPoint: obj.endPoint,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.manualCountTakeoff,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        length: obj.length,
        locked: obj.locked,
        multiDrawingLink: cloneDeep(obj.multiDrawingLink),
        opacity: obj.opacity,
        ordinal: obj.ordinal,
        originX: obj.originX,
        originY: obj.originY,
        pointText: obj.pointText,
        pointTextBackground: obj.pointTextBackground,
        pointTextColor: obj.pointTextColor,
        radius: obj.radius,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        symbolPointId: obj.symbolPointId,
        takeoffId: obj.takeoffId,
        top: absoluteCoords.top,
        type: AnnotationType.circle,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      };
    });

    return {
      annotations,
      customDescription: firstAnnotation.customDescription,
      description: firstAnnotation.description,
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      estimateLineItemId: firstAnnotation.takeoffId,
      id: firstAnnotation.groupId,
      multiPageId: firstAnnotation.multiPageId,
      order: firstAnnotation.order,
      sourceName: firstAnnotation.sourceName,
      subJobId: firstAnnotation.subJobId,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
    };
  }

  private fromNoteAnnotationGroup(group: NoteAnnotationGroup): FabricNoteAnnotation[] {
    return group.annotations.map((annotation) => {
      const props: PropertiesFromAnnotation<NoteAnnotation, ITextboxOptions, 'type' | 'fontSize'> = {
        fabricProperties: {
          angle: annotation.angle,
          fontFamily: annotation.fontFamily,
          fontWeight: annotation.fontWeight,
          height: annotation.height,
          left: annotation.left,
          opacity: annotation.opacity,
          originX: annotation.originX,
          originY: annotation.originY,
          scaleX: annotation.scaleX,
          scaleY: annotation.scaleY,
          strokeWidth: annotation.strokeWidth,
          text: annotation.text,
          top: annotation.top,
          visible: annotation.visible,
          width: annotation.width,
        },
        annotationProperties: {
          baseFill: annotation.baseFill,
          baseStroke: annotation.baseStroke,
          detailScaleMultiplier: group.detailScaleMultiplier,
          drawingId: annotation.drawingId,
          estimateId: group.estimateId,
          groupId: annotation.groupId,
          groupType: AnnotationGroupType.note,
          hidden: annotation.hidden,
          id: annotation.id,
          isIsometric: annotation.isIsometric,
          layerId: annotation.layerId,
          locked: annotation.locked,
          order: group.order,
          styleId: annotation.styleId,
          subJobId: group.subJobId,
          userId: group.user?.id,
          userName: group.user?.name,
          version: annotation.version,
          workspaceId: group.workspaceId,
        },
      };

      const result = new fabric.StickyNote({
        ...props.fabricProperties,
        fontSize: +annotation.fontSize,
      }) as FabricNoteAnnotation;
      Object.assign(result, props.annotationProperties);
      return result;
    });
  }

  private fromPathwayAnnotationGroup(group: PathwayAnnotationGroup): FabricPathwayAnnotation[] {
    return group.annotations.map((annotation) => {
      if (annotation.type === AnnotationType.circle) {
        const props: PropertiesFromAnnotation<PathwayCircleAnnotation, ICircleOptions, 'type'> = {
          fabricProperties: {
            angle: annotation.angle,
            height: annotation.height,
            left: annotation.left,
            opacity: annotation.opacity,
            originX: annotation.originX,
            originY: annotation.originY,
            radius: annotation.radius,
            scaleX: annotation.scaleX,
            scaleY: annotation.scaleY,
            strokeWidth: annotation.strokeWidth,
            top: annotation.top,
            visible: annotation.visible,
            width: annotation.width,
          },
          annotationProperties: {
            baseFill: annotation.baseFill,
            baseStroke: annotation.baseStroke,
            baseVertexStroke: annotation.baseVertexStroke,
            connectionIds: cloneDeep(annotation.connectionIds),
            counted: annotation.counted,
            customDescription: group.customDescription,
            detailScaleMultiplier: group.detailScaleMultiplier,
            drawingId: annotation.drawingId,
            estimateId: group.estimateId,
            groupId: annotation.groupId,
            groupType: AnnotationGroupType.pathway,
            hidden: annotation.hidden,
            id: annotation.id,
            isIsometric: annotation.isIsometric,
            layerId: annotation.layerId,
            locked: annotation.locked,
            order: group.order,
            ordinal: annotation.ordinal,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            userId: group.user?.id,
            userName: group.user?.name,
            version: annotation.version,
            workspaceId: group.workspaceId,
          },
        };
        const result = new fabric.Circle(props.fabricProperties) as FabricPathwayAnnotation;

        Object.assign(result, props.annotationProperties);
        return result;
      } else {
        const props: PropertiesFromAnnotation<PathwayLineAnnotation, ILineOptions, 'x1' | 'y1' | 'x2' | 'y2' | 'type'> =
          {
            fabricProperties: {
              angle: annotation.angle,
              height: annotation.height,
              left: annotation.left,
              opacity: annotation.opacity,
              originX: annotation.originX,
              originY: annotation.originY,
              scaleX: annotation.scaleX,
              scaleY: annotation.scaleY,
              strokeWidth: annotation.strokeWidth,
              top: annotation.top,
              visible: annotation.visible,
              width: annotation.width,
            },
            annotationProperties: {
              baseStroke: annotation.baseStroke,
              counted: annotation.counted,
              customDescription: group.customDescription,
              detailScaleMultiplier: group.detailScaleMultiplier,
              drawingId: annotation.drawingId,
              estimateId: group.estimateId,
              groupId: annotation.groupId,
              groupType: AnnotationGroupType.pathway,
              hidden: annotation.hidden,
              id: annotation.id,
              isIsometric: annotation.isIsometric,
              layerId: annotation.layerId,
              length: annotation.length,
              locked: annotation.locked,
              order: group.order,
              ordinal: annotation.ordinal,
              styleId: annotation.styleId,
              subJobId: group.subJobId,
              userId: group.user?.id,
              userName: group.user?.name,
              version: annotation.version,
              workspaceId: group.workspaceId,
            },
          };
        const result = new fabric.Line(
          [annotation.x1, annotation.y1, annotation.x2, annotation.y2],
          props.fabricProperties
        ) as FabricPathwayAnnotation;

        Object.assign(result, props.annotationProperties);
        return result;
      }
    });
  }

  private toPathwayAnnotationGroup(objects: FabricPathwayAnnotation[]): PathwayAnnotationGroup {
    const firstAnnotation = objects[0];

    const annotations: Required<PathwayAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);
      if (obj.type === AnnotationType.circle) {
        return {
          angle: obj.angle,
          baseFill: obj.baseFill,
          baseStroke: obj.baseStroke,
          baseVertexStroke: obj.baseVertexStroke,
          connectionIds: cloneDeep(obj.connectionIds),
          counted: obj.counted,
          drawingId: obj.drawingId,
          groupId: obj.groupId,
          groupType: AnnotationGroupType.pathway,
          height: obj.height,
          hidden: obj.hidden,
          id: obj.id,
          isIsometric: obj.isIsometric,
          layerId: obj.layerId,
          left: absoluteCoords.left,
          locked: obj.locked,
          opacity: obj.opacity,
          ordinal: obj.ordinal,
          originX: obj.originX,
          originY: obj.originY,
          radius: obj.radius,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          strokeWidth: obj.strokeWidth,
          styleId: obj.styleId,
          top: absoluteCoords.top,
          type: AnnotationType.circle,
          version: obj.version,
          visible: obj.visible,
          width: obj.width,
        };
      } else {
        return {
          angle: obj.angle,
          baseStroke: obj.baseStroke,
          counted: obj.counted,
          drawingId: obj.drawingId,
          groupId: obj.groupId,
          groupType: AnnotationGroupType.pathway,
          height: obj.height,
          hidden: obj.hidden,
          id: obj.id,
          isIsometric: obj.isIsometric,
          layerId: obj.layerId,
          left: absoluteCoords.left,
          length: obj.length,
          locked: obj.locked,
          opacity: obj.opacity,
          ordinal: obj.ordinal,
          originX: obj.originX,
          originY: obj.originY,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          strokeWidth: obj.strokeWidth,
          style: obj.styleId,
          styleId: obj.styleId,
          top: absoluteCoords.top,
          type: AnnotationType.line,
          version: obj.version,
          visible: obj.visible,
          width: obj.width,
          x1: obj.x1,
          x2: obj.x2,
          y1: obj.y1,
          y2: obj.y2,
        };
      }
    });

    return {
      customDescription: firstAnnotation.customDescription,
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      id: firstAnnotation.groupId,
      order: firstAnnotation.order,
      subJobId: firstAnnotation.subJobId,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private toNoteAnnotationGroup(objects: FabricNoteAnnotation[]): NoteAnnotationGroup {
    const firstAnnotation = objects[0];

    const annotations: Required<NoteAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);
      return {
        angle: obj.angle,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.note,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.note,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
        text: obj.text,
        fontFamily: obj.fontFamily,
        fontSize: '' + obj.fontSize,
        fontWeight: obj.fontWeight,
      };
    });

    return {
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      id: firstAnnotation.groupId,
      order: firstAnnotation.order,
      subJobId: firstAnnotation.subJobId,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromPenAnnotationGroup(group: PenAnnotationGroup): FabricPenAnnotation[] {
    return group.annotations.map((annotation) => {
      const props: PropertiesFromAnnotation<PenAnnotation, IPathOptions, 'type' | 'path'> = {
        fabricProperties: {
          angle: annotation.angle,
          height: annotation.height,
          left: annotation.left,
          opacity: annotation.opacity,
          originX: annotation.originX,
          originY: annotation.originY,
          scaleX: annotation.scaleX,
          scaleY: annotation.scaleY,
          strokeLineCap: annotation.strokeLineCap,
          strokeWidth: annotation.strokeWidth,
          top: annotation.top,
          visible: annotation.visible,
          width: annotation.width,
        },
        annotationProperties: {
          baseStroke: annotation.baseStroke,
          detailScaleMultiplier: group.detailScaleMultiplier,
          drawingId: annotation.drawingId,
          estimateId: group.estimateId,
          groupId: annotation.groupId,
          groupType: AnnotationGroupType.pen,
          hidden: annotation.hidden,
          id: annotation.id,
          isIsometric: annotation.isIsometric,
          layerId: annotation.layerId,
          locked: annotation.locked,
          order: group.order,
          penPath: annotation.penPath,
          styleId: annotation.styleId,
          subJobId: group.subJobId,
          userId: group.user?.id,
          userName: group.user?.name,
          version: annotation.version,
          workspaceId: group.workspaceId,
        },
      };
      const result = new fabric.Path(JSON.parse(annotation.penPath), props.fabricProperties) as FabricPenAnnotation;
      Object.assign(result, props.annotationProperties);
      return result;
    });
  }

  private toPenAnnotationGroup(objects: FabricPenAnnotation[]): PenAnnotationGroup {
    const firstAnnotation = objects[0];

    const annotations: Required<PenAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);
      return {
        angle: obj.angle,
        baseStroke: obj.baseStroke,
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.pen,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        penPath: JSON.stringify(obj.path),
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeLineCap: obj.strokeLineCap,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.path,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      };
    });
    return {
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      id: firstAnnotation.groupId,
      order: firstAnnotation.order,
      subJobId: firstAnnotation.subJobId,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromPolygonAnnotationGroup(group: PolygonAnnotationGroup): FabricPolygonAnnotation {
    const annotation = group.annotations[0];
    const props: PropertiesFromAnnotation<PolygonAnnotation, IPolylineOptions, 'points' | 'type'> = {
      fabricProperties: {
        angle: annotation.angle,
        height: annotation.height,
        left: annotation.left,
        opacity: annotation.opacity,
        originX: annotation.originX,
        originY: annotation.originY,
        scaleX: annotation.scaleX,
        scaleY: annotation.scaleY,
        strokeWidth: annotation.strokeWidth,
        top: annotation.top,
        visible: annotation.visible,
        width: annotation.width,
      },
      annotationProperties: {
        area: annotation.area,
        baseFill: annotation.baseFill,
        baseStroke: annotation.baseStroke,
        baseStrokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
        baseVertexStroke: annotation.baseVertexStroke,
        detailScaleMultiplier: group.detailScaleMultiplier,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.polygon,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        length: annotation.length,
        locked: annotation.locked,
        order: group.order,
        rawLength: annotation.rawLength,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
        workspaceId: group.workspaceId,
      },
    };

    const polygonPoints = annotation.points.map((point) => new fabric.Point(point.x, point.y));
    const result = new fabric.Polygon(polygonPoints, props.fabricProperties) as FabricPolygonAnnotation;

    Object.assign(result, props.annotationProperties);
    return result;
  }

  private toPolygonAnnotationGroup(obj: FabricPolygonAnnotation): PolygonAnnotationGroup {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

    const annotations: Required<PolygonAnnotation>[] = [
      {
        angle: obj.angle,
        area: obj.area,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseStrokeDashArray: cloneDeep(obj.baseStrokeDashArray),
        baseVertexStroke: obj.baseVertexStroke,
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.polygon,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        length: obj.length,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        points: obj.points.map((p) => ({ x: p.x, y: p.y })),
        rawLength: obj.rawLength,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.polygon,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      },
    ];

    return {
      detailScaleMultiplier: obj.detailScaleMultiplier,
      drawingId: obj.drawingId,
      estimateId: obj.estimateId,
      id: obj.groupId,
      order: obj.order,
      subJobId: obj.subJobId,
      user: { id: obj.userId, name: obj.userName },
      workspaceId: obj.workspaceId,
      annotations,
    };
  }

  private fromPolygonWorkspaceAnnotationGroup(
    group: PolygonWorkspaceAnnotationGroup
  ): FabricPolygonWorkspaceAnnotation {
    const annotation = group.annotations[0];

    const props: PropertiesFromAnnotation<PolygonWorkspaceAnnotation, IPolygonWorkspaceOptions, 'points' | 'type'> = {
      fabricProperties: {
        angle: annotation.angle,
        height: annotation.height,
        label: annotation.label,
        left: annotation.left,
        opacity: annotation.opacity,
        originX: annotation.originX,
        originY: annotation.originY,
        scaleX: annotation.scaleX,
        scaleY: annotation.scaleY,
        strokeWidth: annotation.strokeWidth,
        top: annotation.top,
        visible: annotation.visible,
        width: annotation.width,
      },
      annotationProperties: {
        baseFill: annotation.baseFill,
        baseStroke: annotation.baseStroke,
        baseStrokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
        baseVertexStroke: annotation.baseVertexStroke,
        detailScale: annotation.detailScale,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.polygonWorkspace,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        locked: annotation.locked,
        order: group.order,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
      },
    };

    const polygonPoints = annotation.points.map((p) => new fabric.Point(p.x, p.y));
    const result = new fabric.PolygonWorkspace(
      polygonPoints,
      props.fabricProperties
    ) as FabricPolygonWorkspaceAnnotation;

    Object.assign(result, props.annotationProperties);
    return result;
  }

  private toPolygonWorkspaceAnnotationGroup(obj: FabricPolygonWorkspaceAnnotation): PolygonWorkspaceAnnotationGroup {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

    const annotations: Required<PolygonWorkspaceAnnotation>[] = [
      {
        angle: obj.angle,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseStrokeDashArray: cloneDeep(obj.baseStrokeDashArray),
        baseVertexStroke: obj.baseVertexStroke,
        detailScale: obj.detailScale,
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.polygonWorkspace,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        label: obj.label,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        points: obj.points.map((p) => ({ x: p.x, y: p.y })),
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.polygonWorkspace,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      },
    ];

    return {
      drawingId: obj.drawingId,
      estimateId: obj.estimateId,
      id: obj.groupId,
      order: obj.order,
      subJobId: obj.subJobId,
      user: { id: obj.userId, name: obj.userName },
      annotations,
    };
  }

  private fromRectangleAnnotationGroup(group: RectangleAnnotationGroup): FabricRectangleAnnotation {
    const annotation = group.annotations[0];

    const props: PropertiesFromAnnotation<RectangleAnnotation, IRectOptions, 'type'> = {
      fabricProperties: {
        angle: annotation.angle,
        height: annotation.height,
        left: annotation.left,
        opacity: annotation.opacity,
        originX: annotation.originX,
        originY: annotation.originY,
        scaleX: annotation.scaleX,
        scaleY: annotation.scaleY,
        strokeWidth: annotation.strokeWidth,
        top: annotation.top,
        visible: annotation.visible,
        width: annotation.width,
      },
      annotationProperties: {
        area: annotation.area,
        baseFill: annotation.baseFill,
        baseStroke: annotation.baseStroke,
        baseStrokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
        baseVertexStroke: annotation.baseVertexStroke,
        detailScaleMultiplier: group.detailScaleMultiplier,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.rectangle,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        length: annotation.length,
        locked: annotation.locked,
        order: group.order,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
        workspaceId: group.workspaceId,
      },
    };
    const result = new fabric.Rect(props.fabricProperties) as FabricRectangleAnnotation;

    // Merge group/domain fields onto the fabric shape
    Object.assign(result, props.annotationProperties);
    return result;
  }

  private toRectangleAnnotationGroup(obj: FabricRectangleAnnotation): RectangleAnnotationGroup {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

    const annotations: Required<RectangleAnnotation>[] = [
      {
        angle: obj.angle,
        area: obj.area,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseStrokeDashArray: cloneDeep(obj.baseStrokeDashArray),
        baseVertexStroke: obj.baseVertexStroke,
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.rectangle,
        height: obj.height,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        length: obj.length,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.rectangle,
        version: obj.version,
        visible: obj.visible,
        width: obj.width,
      },
    ];

    return {
      annotations,
      detailScaleMultiplier: obj.detailScaleMultiplier,
      drawingId: obj.drawingId,
      estimateId: obj.estimateId,
      id: obj.groupId,
      order: obj.order,
      subJobId: obj.subJobId,
      user: { id: obj.userId, name: obj.userName },
      workspaceId: obj.workspaceId,
    };
  }

  private fromRectangularWorkspaceAnnotationGroup(
    group: RectangularWorkspaceAnnotationGroup
  ): FabricRectangularWorkspaceAnnotation {
    const annotation = group.annotations[0];

    const props: PropertiesFromAnnotation<RectangularWorkspaceAnnotation, IRectangleWorkspaceOptions, 'type'> = {
      fabricProperties: {
        angle: annotation.angle,
        height: annotation.height,
        label: annotation.label,
        left: annotation.left,
        opacity: annotation.opacity,
        originX: annotation.originX,
        originY: annotation.originY,
        scaleX: annotation.scaleX,
        scaleY: annotation.scaleY,
        strokeWidth: annotation.strokeWidth,
        top: annotation.top,
        visible: annotation.visible,
        width: annotation.width,
      },
      annotationProperties: {
        baseFill: annotation.baseFill,
        baseStroke: annotation.baseStroke,
        baseStrokeDashArray: cloneDeep(annotation.baseStrokeDashArray),
        baseVertexStroke: annotation.baseVertexStroke,
        detailScale: annotation.detailScale,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.rectangularWorkspace,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        locked: annotation.locked,
        order: group.order,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
      },
    };

    const result = new fabric.RectangleWorkspace(props.fabricProperties) as FabricRectangularWorkspaceAnnotation;

    Object.assign(result, props.annotationProperties);
    return result;
  }

  private toRectangularWorkspaceAnnotationGroup(
    obj: FabricRectangularWorkspaceAnnotation
  ): RectangularWorkspaceAnnotationGroup {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

    const annotations: Required<RectangularWorkspaceAnnotation>[] = [
      {
        angle: obj.angle,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseVertexStroke: obj.baseVertexStroke,
        baseStrokeDashArray: cloneDeep(obj.baseStrokeDashArray),
        drawingId: obj.drawingId,
        groupId: obj.groupId,
        groupType: AnnotationGroupType.rectangularWorkspace,
        hidden: obj.hidden,
        id: obj.id,
        isIsometric: obj.isIsometric,
        layerId: obj.layerId,
        left: absoluteCoords.left,
        locked: obj.locked,
        opacity: obj.opacity,
        originX: obj.originX,
        originY: obj.originY,
        width: obj.width,
        height: obj.height,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        strokeWidth: obj.strokeWidth,
        styleId: obj.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.rectangularWorkspace,
        version: obj.version,
        visible: obj.visible,
        label: obj.label,
        detailScale: obj.detailScale,
      },
    ];

    return {
      drawingId: obj.drawingId,
      estimateId: obj.estimateId,
      id: obj.groupId,
      order: obj.order,
      subJobId: obj.subJobId,
      user: { id: obj.userId, name: obj.userName },
      annotations,
    };
  }
}

function flatArray<T>(array: T[][]): T[] {
  return array.reduce((prev, current) => [...prev, ...current], []); // this would be Array.flat, but it's only supported on es2019
}

type Diff<A, B> = {
  [K in Exclude<keyof A, keyof B>]: A[K];
};

type Intersection<A, B> = {
  [K in Extract<keyof A, keyof B>]: A[K];
};

type PropertiesFromAnnotation<TAnnotation extends Annotation, FabricOptions, OmitKeys extends keyof any> = {
  fabricProperties: Omit<Intersection<FabricAnnotationProperties<TAnnotation>, FabricOptions>, OmitKeys>;
  annotationProperties: Diff<FabricAnnotationProperties<TAnnotation>, FabricOptions>;
};
