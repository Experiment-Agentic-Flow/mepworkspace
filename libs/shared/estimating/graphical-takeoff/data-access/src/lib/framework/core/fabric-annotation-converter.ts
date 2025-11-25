import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  AreaTakeoffAnnotation,
  ArrowAnnotation,
  ArrowCircleAnnotation,
  ArrowLineAnnotation,
  ArrowTriangleAnnotation,
  AutoCountTakeoffAnnotation,
  AvoidanceAreaAnnotation,
  CircleAnnotation,
  DimensionAnnotation,
  DimensionLineAnnotation,
  DimensionVertexAnnotation,
  FreehandHighlighterAnnotation,
  ImageAnnotation,
  LengthTakeoffAnnotation,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
  LineHighlighterAnnotation,
  LineHighlighterCircleAnnotation,
  LineHighlighterLineAnnotation,
  LinkedViewAnnotation,
  ManualCountTakeoffAnnotation,
  NoteAnnotation,
  PathwayAnnotation,
  PathwayCircleAnnotation,
  PathwayLineAnnotation,
  PenAnnotation,
  PolygonAnnotation,
  PolygonWorkspaceAnnotation,
  RectangleAnnotation,
  RectangularWorkspaceAnnotation,
  UngroupedAnnotation,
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
import { groupBy } from 'lodash';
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
            return [this.fromAreaTakeoffAnnotationGroup(group as AnnotationGroup<AreaTakeoffAnnotation>)];
          }
          case AnnotationGroupType.avoidanceArea: {
            return [this.fromAvoidanceAreaAnnotationGroup(group as AnnotationGroup<AvoidanceAreaAnnotation>)];
          }
          case AnnotationGroupType.arrow: {
            return this.fromArrowAnnotationGroup(group as AnnotationGroup<ArrowAnnotation>);
          }
          case AnnotationGroupType.autoCountTakeoff: {
            return this.fromAutoCountTakeoffAnnotationGroup(group as AnnotationGroup<AutoCountTakeoffAnnotation>);
          }
          case AnnotationGroupType.circle: {
            return [this.fromCircleAnnotationGroup(group as AnnotationGroup<CircleAnnotation>)];
          }
          case AnnotationGroupType.dimension: {
            return this.fromDimensionAnnotationGroup(group as AnnotationGroup<DimensionAnnotation>);
          }
          case AnnotationGroupType.freehandHighlighter: {
            return this.fromFreehandHighlighterAnnotationGroup(group as AnnotationGroup<FreehandHighlighterAnnotation>);
          }
          case AnnotationGroupType.image: {
            return [this.fromImageAnnotationGroup(group as AnnotationGroup<ImageAnnotation>)];
          }
          case AnnotationGroupType.lengthTakeoff: {
            return this.fromLengthTakeoffAnnotationGroup(group as AnnotationGroup<LengthTakeoffAnnotation>);
          }
          case AnnotationGroupType.lineHighlighter: {
            return this.fromLineHighlighterAnnotationGroup(group as AnnotationGroup<LineHighlighterAnnotation>);
          }
          case AnnotationGroupType.linkedView: {
            return [this.fromLinkedViewAnnotationGroup(group as AnnotationGroup<LinkedViewAnnotation>)];
          }
          case AnnotationGroupType.manualCountTakeoff: {
            return this.fromManualCountTakeoffAnnotationGroup(group as AnnotationGroup<ManualCountTakeoffAnnotation>);
          }
          case AnnotationGroupType.note: {
            return this.fromNoteAnnotationGroup(group as AnnotationGroup<NoteAnnotation>);
          }
          case AnnotationGroupType.pathway: {
            return this.fromPathAnnotationGroup(group as AnnotationGroup<PathwayAnnotation>);
          }
          case AnnotationGroupType.pen: {
            return this.fromPenAnnotationGroup(group as AnnotationGroup<PenAnnotation>);
          }
          case AnnotationGroupType.polygon: {
            return [this.fromPolygonAnnotationGroup(group as AnnotationGroup<PolygonAnnotation>)];
          }
          case AnnotationGroupType.polygonWorkspace: {
            return [this.fromPolygonWorkspaceAnnotationGroup(group as AnnotationGroup<PolygonWorkspaceAnnotation>)];
          }
          case AnnotationGroupType.rectangle: {
            return [this.fromRectangleAnnotationGroup(group as AnnotationGroup<RectangleAnnotation>)];
          }
          case AnnotationGroupType.rectangularWorkspace: {
            return [
              this.fromRectangularWorkspaceAnnotationGroup(group as AnnotationGroup<RectangularWorkspaceAnnotation>),
            ];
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

  private fromAreaTakeoffAnnotationGroup(group: AnnotationGroup<AreaTakeoffAnnotation>): FabricAreaTakeoffAnnotation {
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
        baseStrokeDashArray: annotation.baseStrokeDashArray,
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
        multiPageId: group.multiPageId,
        order: group.order,
        rawLength: annotation.rawLength,
        sourceName: group.sourceName,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        takeoffId: annotation.takeoffId,
        totalIsoLength: undefined,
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

  private toAreaTakeoffAnnotationGroup(obj: FabricAreaTakeoffAnnotation): AnnotationGroup<AreaTakeoffAnnotation> {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

    const annotations: Required<AreaTakeoffAnnotation>[] = [
      {
        angle: obj.angle,
        area: obj.area,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseStrokeDashArray: obj.baseStrokeDashArray,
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
      multiPageId: obj.multiPageId,
      order: obj.order,
      sourceName: obj.sourceName,
      subJobId: obj.subJobId,
      totalIsoLength: obj.totalIsoLength,
      user: { id: obj.userId, name: obj.userName },
      workspaceId: obj.workspaceId,
      annotations,
    };
  }

  private fromAvoidanceAreaAnnotationGroup(
    group: AnnotationGroup<AvoidanceAreaAnnotation>
  ): FabricAvoidanceAreaAnnotation {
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
        baseStrokeDashArray: annotation.baseStrokeDashArray,
        baseVertexStroke: annotation.baseVertexStroke,
        customDescription: group.customDescription,
        description: group.description,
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
        multiPageId: group.multiPageId,
        order: group.order,
        sourceName: group.sourceName,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        totalIsoLength: undefined,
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

  private toAvoidanceAreaAnnotationGroup(obj: FabricAvoidanceAreaAnnotation): AnnotationGroup<AvoidanceAreaAnnotation> {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

    const annotations: Required<AvoidanceAreaAnnotation>[] = [
      {
        angle: obj.angle,
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        baseStrokeDashArray: obj.baseStrokeDashArray,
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
      description: obj.description,
      detailScaleMultiplier: obj.detailScaleMultiplier,
      drawingId: obj.drawingId,
      estimateId: obj.estimateId,
      estimateLineItemId: undefined,
      id: obj.groupId,
      multiPageId: obj.multiPageId,
      order: obj.order,
      sourceName: obj.sourceName,
      subJobId: obj.subJobId,
      totalIsoLength: obj.totalIsoLength,
      user: { id: obj.userId, name: obj.userName },
      workspaceId: obj.workspaceId,
      annotations,
    };
  }

  private fromArrowAnnotationGroup(group: AnnotationGroup<ArrowAnnotation>): FabricArrowAnnotation[] {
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
              baseStrokeDashArray: annotation.baseStrokeDashArray,
              baseVertexStroke: annotation.baseVertexStroke,
              connectionIds: annotation.connectionIds,
              customDescription: undefined,
              description: undefined,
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
              multiPageId: group.multiPageId,
              order: group.order,
              ordinal: annotation.ordinal,
              sourceName: group.sourceName,
              styleId: annotation.styleId,
              subJobId: group.subJobId,
              totalIsoLength: undefined,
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
                baseStrokeDashArray: annotation.baseStrokeDashArray,
                customDescription: undefined,
                description: undefined,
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
                multiPageId: group.multiPageId,
                order: group.order,
                ordinal: annotation.ordinal,
                sourceName: group.sourceName,
                styleId: annotation.styleId,
                subJobId: group.subJobId,
                totalIsoLength: undefined,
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
              connectionIds: annotation.connectionIds,
              customDescription: undefined,
              description: undefined,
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
              multiPageId: group.multiPageId,
              order: group.order,
              ordinal: annotation.ordinal,
              sourceName: group.sourceName,
              styleId: annotation.styleId,
              subJobId: group.subJobId,
              symbolPointId: annotation.symbolPointId,
              totalIsoLength: undefined,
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

  private toArrowAnnotationGroup(objects: FabricArrowAnnotation[]): AnnotationGroup<ArrowAnnotation> {
    const firstAnnotation = objects[0];

    const annotations: Required<ArrowAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

      switch (obj.type) {
        case AnnotationType.triangle: {
          return {
            angle: obj.angle,
            baseFill: obj.baseFill,
            baseStroke: obj.baseStroke,
            baseStrokeDashArray: obj.baseStrokeDashArray,
            baseVertexStroke: obj.baseVertexStroke,
            connectionIds: obj.connectionIds,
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
            baseStrokeDashArray: obj.baseStrokeDashArray,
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
            connectionIds: obj.connectionIds,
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
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      estimateLineItemId: undefined,
      id: firstAnnotation.groupId,
      multiPageId: firstAnnotation.multiPageId,
      order: firstAnnotation.order,
      sourceName: firstAnnotation.sourceName,
      subJobId: firstAnnotation.subJobId,
      totalIsoLength: undefined,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromAutoCountTakeoffAnnotationGroup(
    group: AnnotationGroup<AutoCountTakeoffAnnotation>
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
          totalIsoLength: undefined,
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
  ): AnnotationGroup<AutoCountTakeoffAnnotation> {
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
      multiPageId: firstObject.multiPageId,
      order: firstObject.order,
      sourceName: firstObject.sourceName,
      subJobId: firstObject.subJobId,
      totalIsoLength: undefined,
      user: { id: firstObject.userId, name: firstObject.userName },
      workspaceId: firstObject.workspaceId,
      annotations,
    };
  }

  private fromCircleAnnotationGroup(group: AnnotationGroup<CircleAnnotation>): FabricCircleAnnotation {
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
        customDescription: undefined,
        description: undefined,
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
        multiPageId: group.multiPageId,
        order: group.order,
        rawLength: annotation.rawLength,
        sourceName: group.sourceName,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        totalIsoLength: undefined,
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

  private toCircleAnnotationGroup(object: FabricCircleAnnotation): AnnotationGroup<CircleAnnotation> {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(object);

    const annotations: Required<CircleAnnotation>[] = [
      {
        angle: object.angle,
        area: object.area,
        baseFill: object.baseFill,
        baseStroke: object.baseStroke,
        baseVertexStroke: object.baseVertexStroke,
        drawingId: object.drawingId,
        groupId: object.groupId,
        groupType: AnnotationGroupType.circle,
        height: object.height,
        hidden: object.hidden,
        id: object.id,
        isIsometric: object.isIsometric,
        layerId: object.layerId,
        left: absoluteCoords.left,
        length: object.length,
        locked: object.locked,
        opacity: object.opacity,
        originX: object.originX,
        originY: object.originY,
        radius: object.radius,
        rawLength: object.rawLength,
        scaleX: object.scaleX,
        scaleY: object.scaleY,
        strokeWidth: object.strokeWidth,
        styleId: object.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.circle,
        version: object.version,
        visible: object.visible,
        width: object.width,
      },
    ];

    return {
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: object.detailScaleMultiplier,
      drawingId: object.drawingId,
      estimateId: object.estimateId,
      estimateLineItemId: undefined,
      id: object.groupId,
      multiPageId: undefined,
      order: object.order,
      sourceName: object.sourceName,
      subJobId: object.subJobId,
      totalIsoLength: undefined,
      user: { id: object.userId, name: object.userName },
      workspaceId: object.workspaceId,
      annotations,
    };
  }

  private fromDimensionAnnotationGroup(group: AnnotationGroup<DimensionAnnotation>): FabricDimensionAnnotation[] {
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
            connectionIds: annotation.connectionIds,
            customDescription: undefined,
            description: undefined,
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
            multiPageId: group.multiPageId,
            order: group.order,
            sourceName: group.sourceName,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            totalIsoLength: undefined,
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
            baseStrokeDashArray: annotation.baseStrokeDashArray,
            customDescription: undefined,
            description: undefined,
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
            multiPageId: group.multiPageId,
            order: group.order,
            sourceName: group.sourceName,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            totalIsoLength: undefined,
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

  private toDimensionAnnotationGroup(objects: FabricDimensionAnnotation[]): AnnotationGroup<DimensionAnnotation> {
    const firstAnnotation = objects[0];

    const annotations: Required<DimensionAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);

      if (obj.type === AnnotationType.amorphousVertex) {
        return {
          angle: obj.angle,
          baseStroke: obj.baseStroke,
          connectionIds: obj.connectionIds,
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
        baseStrokeDashArray: obj.baseStrokeDashArray,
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
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      estimateLineItemId: undefined,
      id: firstAnnotation.groupId,
      multiPageId: firstAnnotation.multiPageId,
      order: firstAnnotation.order,
      sourceName: firstAnnotation.sourceName,
      subJobId: firstAnnotation.subJobId,
      totalIsoLength: undefined,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromFreehandHighlighterAnnotationGroup(
    group: AnnotationGroup<FreehandHighlighterAnnotation>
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
          customDescription: undefined,
          description: undefined,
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
          multiPageId: group.multiPageId,
          order: group.order,
          sourceName: group.sourceName,
          styleId: annotation.styleId,
          subJobId: group.subJobId,
          totalIsoLength: undefined,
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
  ): AnnotationGroup<FreehandHighlighterAnnotation> {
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
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      estimateLineItemId: undefined,
      id: firstAnnotation.groupId,
      multiPageId: firstAnnotation.multiPageId,
      order: firstAnnotation.order,
      sourceName: firstAnnotation.sourceName,
      subJobId: firstAnnotation.subJobId,
      totalIsoLength: undefined,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromImageAnnotationGroup(group: AnnotationGroup<ImageAnnotation>): FabricImageAnnotation {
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
        customDescription: undefined,
        description: undefined,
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
        multiPageId: group.multiPageId,
        order: group.order,
        sourceName: group.sourceName,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        totalIsoLength: undefined,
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

  private toImageAnnotationGroup(objects: FabricImageAnnotation): AnnotationGroup<ImageAnnotation> {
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
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: objects.detailScaleMultiplier,
      drawingId: objects.drawingId,
      estimateId: objects.estimateId,
      estimateLineItemId: undefined,
      id: objects.groupId,
      multiPageId: undefined,
      order: objects.order,
      sourceName: objects.sourceName,
      subJobId: objects.subJobId,
      totalIsoLength: undefined,
      user: { id: objects.userId, name: objects.userName },
      workspaceId: objects.workspaceId,
      annotations,
    };
  }

  private fromLengthTakeoffAnnotationGroup(
    group: AnnotationGroup<LengthTakeoffAnnotation>
  ): FabricLengthTakeoffAnnotation[] {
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
            connectionIds: annotation.connectionIds,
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
            multiDrawingLink: annotation.multiDrawingLink,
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
            strokeDashArray: annotation.baseStrokeDashArray,
            strokeWidth: annotation.strokeWidth,
            top: annotation.top,
            visible: annotation.visible,
            width: annotation.width,
          },
          annotationProperties: {
            baseStroke: annotation.baseStroke,
            baseStrokeDashArray: annotation.baseStrokeDashArray,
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

  private toLengthTakeoffAnnotationGroup(
    objects: FabricLengthTakeoffAnnotation[]
  ): AnnotationGroup<LengthTakeoffAnnotation> {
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
          connectionIds: obj.connectionIds,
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
          multiDrawingLink: obj.multiDrawingLink,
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
          baseStrokeDashArray: obj.baseStrokeDashArray,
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
          strokeDashArray: obj.baseStrokeDashArray,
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

  private fromLineHighlighterAnnotationGroup(
    group: AnnotationGroup<LineHighlighterAnnotation>
  ): FabricLineHighlighterAnnotation[] {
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
            connectionIds: annotation.connectionIds,
            customDescription: undefined,
            description: undefined,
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
            multiPageId: group.multiPageId,
            order: group.order,
            ordinal: annotation.ordinal,
            sourceName: group.sourceName,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            totalIsoLength: undefined,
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
            customDescription: undefined,
            description: undefined,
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
            multiPageId: group.multiPageId,
            order: group.order,
            ordinal: annotation.ordinal,
            sourceName: group.sourceName,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            totalIsoLength: undefined,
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

  private toLineHighlighterAnnotationGroup(
    objects: FabricLineHighlighterAnnotation[]
  ): AnnotationGroup<LineHighlighterAnnotation> {
    const firstAnnotation = objects[0];

    const annotations: Required<LineHighlighterAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);
      if (obj.type === AnnotationType.circle) {
        return {
          angle: obj.angle,
          baseFill: obj.baseFill,
          baseStroke: obj.baseStroke,
          baseVertexStroke: obj.baseVertexStroke,
          connectionIds: obj.connectionIds,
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
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      estimateLineItemId: undefined,
      id: firstAnnotation.groupId,
      multiPageId: firstAnnotation.multiPageId,
      order: firstAnnotation.order,
      sourceName: firstAnnotation.sourceName,
      subJobId: firstAnnotation.subJobId,
      totalIsoLength: undefined,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromLinkedViewAnnotationGroup(group: AnnotationGroup<LinkedViewAnnotation>): FabricLinkedViewAnnotation {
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
        customDescription: undefined,
        description: undefined,
        detailScaleMultiplier: group.detailScaleMultiplier,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.linkedView,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        linkedView: annotation.linkedView,
        locked: annotation.locked,
        multiPageId: group.multiPageId,
        order: group.order,
        sourceName: group.sourceName,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        totalIsoLength: undefined,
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

  toLinkedViewAnnotationGroup(obj: FabricLinkedViewAnnotation): AnnotationGroup<LinkedViewAnnotation> {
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
        linkedView: obj.linkedView,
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
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: obj.detailScaleMultiplier,
      drawingId: obj.drawingId,
      estimateId: obj.estimateId,
      estimateLineItemId: undefined,
      id: obj.groupId,
      multiPageId: obj.multiPageId,
      order: obj.order,
      sourceName: obj.sourceName,
      subJobId: obj.subJobId,
      totalIsoLength: undefined,
      user: { id: obj.userId, name: obj.userName },
      workspaceId: obj.workspaceId,
      annotations,
    };
  }

  private fromManualCountTakeoffAnnotationGroup(
    group: AnnotationGroup<ManualCountTakeoffAnnotation>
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
          multiDrawingLink: obj.multiDrawingLink,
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
          totalIsoLength: undefined,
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
  ): AnnotationGroup<ManualCountTakeoffAnnotation> {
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
        multiDrawingLink: obj.multiDrawingLink,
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
      totalIsoLength: undefined,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
    };
  }

  private fromNoteAnnotationGroup(group: AnnotationGroup<NoteAnnotation>): FabricNoteAnnotation[] {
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
          customDescription: undefined,
          description: undefined,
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
          multiPageId: group.multiPageId,
          order: group.order,
          sourceName: group.sourceName,
          styleId: annotation.styleId,
          subJobId: group.subJobId,
          totalIsoLength: undefined,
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

  private fromPathAnnotationGroup(group: AnnotationGroup<PathwayAnnotation>): FabricPathwayAnnotation[] {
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
            connectionIds: annotation.connectionIds,
            counted: annotation.counted,
            customDescription: group.customDescription,
            description: group.description,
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
            multiPageId: group.multiPageId,
            order: group.order,
            ordinal: annotation.ordinal,
            sourceName: group.sourceName,
            styleId: annotation.styleId,
            subJobId: group.subJobId,
            totalIsoLength: group.totalIsoLength,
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
              description: group.description,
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
              multiPageId: group.multiPageId,
              order: group.order,
              ordinal: annotation.ordinal,
              sourceName: group.sourceName,
              styleId: annotation.styleId,
              subJobId: group.subJobId,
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
        ) as FabricPathwayAnnotation;

        Object.assign(result, props.annotationProperties);
        return result;
      }
    });
  }

  private toPathwayAnnotationGroup(objects: FabricPathwayAnnotation[]): AnnotationGroup<PathwayAnnotation> {
    const firstAnnotation = objects[0];

    const annotations: Required<PathwayAnnotation>[] = objects.map((obj) => {
      const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(obj);
      if (obj.type === AnnotationType.circle) {
        return {
          angle: obj.angle,
          baseFill: obj.baseFill,
          baseStroke: obj.baseStroke,
          baseVertexStroke: obj.baseVertexStroke,
          connectionIds: obj.connectionIds,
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
      description: firstAnnotation.description,
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      estimateLineItemId: undefined,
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

  private toNoteAnnotationGroup(objects: FabricNoteAnnotation[]): AnnotationGroup<NoteAnnotation> {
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
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      estimateLineItemId: undefined,
      id: firstAnnotation.groupId,
      multiPageId: firstAnnotation.multiPageId,
      order: firstAnnotation.order,
      sourceName: firstAnnotation.sourceName,
      subJobId: firstAnnotation.subJobId,
      totalIsoLength: undefined,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromPenAnnotationGroup(group: AnnotationGroup<PenAnnotation>): FabricPenAnnotation[] {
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
          customDescription: group.customDescription,
          description: group.description,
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
          multiPageId: group.multiPageId,
          order: group.order,
          penPath: annotation.penPath,
          sourceName: group.sourceName,
          styleId: annotation.styleId,
          subJobId: group.subJobId,
          totalIsoLength: group.totalIsoLength,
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

  private toPenAnnotationGroup(objects: FabricPenAnnotation[]): AnnotationGroup<PenAnnotation> {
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
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: firstAnnotation.detailScaleMultiplier,
      drawingId: firstAnnotation.drawingId,
      estimateId: firstAnnotation.estimateId,
      estimateLineItemId: undefined,
      id: firstAnnotation.groupId,
      multiPageId: firstAnnotation.multiPageId,
      order: firstAnnotation.order,
      sourceName: firstAnnotation.sourceName,
      subJobId: firstAnnotation.subJobId,
      totalIsoLength: undefined,
      user: { id: firstAnnotation.userId, name: firstAnnotation.userName },
      workspaceId: firstAnnotation.workspaceId,
      annotations,
    };
  }

  private fromPolygonAnnotationGroup(group: AnnotationGroup<PolygonAnnotation>): FabricPolygonAnnotation {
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
        baseStrokeDashArray: annotation.baseStrokeDashArray,
        baseVertexStroke: annotation.baseVertexStroke,
        customDescription: undefined,
        description: undefined,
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
        multiPageId: group.multiPageId,
        order: group.order,
        rawLength: annotation.rawLength,
        sourceName: group.sourceName,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        totalIsoLength: undefined,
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

  private toPolygonAnnotationGroup(object: FabricPolygonAnnotation): AnnotationGroup<PolygonAnnotation> {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(object);

    const annotations: Required<PolygonAnnotation>[] = [
      {
        angle: object.angle,
        area: object.area,
        baseFill: object.baseFill,
        baseStroke: object.baseStroke,
        baseStrokeDashArray: object.baseStrokeDashArray,
        baseVertexStroke: object.baseVertexStroke,
        drawingId: object.drawingId,
        groupId: object.groupId,
        groupType: AnnotationGroupType.polygon,
        height: object.height,
        hidden: object.hidden,
        id: object.id,
        isIsometric: object.isIsometric,
        layerId: object.layerId,
        left: absoluteCoords.left,
        length: object.length,
        locked: object.locked,
        opacity: object.opacity,
        originX: object.originX,
        originY: object.originY,
        points: object.points.map((p) => ({ x: p.x, y: p.y })),
        rawLength: object.rawLength,
        scaleX: object.scaleX,
        scaleY: object.scaleY,
        strokeWidth: object.strokeWidth,
        styleId: object.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.polygon,
        version: object.version,
        visible: object.visible,
        width: object.width,
      },
    ];

    return {
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: object.detailScaleMultiplier,
      drawingId: object.drawingId,
      estimateId: object.estimateId,
      estimateLineItemId: undefined,
      id: object.groupId,
      multiPageId: object.multiPageId,
      order: object.order,
      sourceName: object.sourceName,
      subJobId: object.subJobId,
      totalIsoLength: undefined,
      user: { id: object.userId, name: object.userName },
      workspaceId: object.workspaceId,
      annotations,
    };
  }

  private fromPolygonWorkspaceAnnotationGroup(
    group: AnnotationGroup<PolygonWorkspaceAnnotation>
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
        baseStrokeDashArray: annotation.baseStrokeDashArray,
        baseVertexStroke: annotation.baseVertexStroke,
        customDescription: undefined,
        description: undefined,
        detailScale: annotation.detailScale,
        detailScaleMultiplier: group.detailScaleMultiplier,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.polygonWorkspace,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        locked: annotation.locked,
        multiPageId: group.multiPageId,
        order: group.order,
        sourceName: group.sourceName,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        totalIsoLength: undefined,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
        workspaceId: group.workspaceId,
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

  private toPolygonWorkspaceAnnotationGroup(
    object: FabricPolygonWorkspaceAnnotation
  ): AnnotationGroup<PolygonWorkspaceAnnotation> {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(object);

    const annotations: Required<PolygonWorkspaceAnnotation>[] = [
      {
        angle: object.angle,
        baseFill: object.baseFill,
        baseStroke: object.baseStroke,
        baseStrokeDashArray: object.baseStrokeDashArray,
        baseVertexStroke: object.baseVertexStroke,
        detailScale: object.detailScale,
        drawingId: object.drawingId,
        groupId: object.groupId,
        groupType: AnnotationGroupType.polygonWorkspace,
        height: object.height,
        hidden: object.hidden,
        id: object.id,
        isIsometric: object.isIsometric,
        label: object.label,
        layerId: object.layerId,
        left: absoluteCoords.left,
        locked: object.locked,
        opacity: object.opacity,
        originX: object.originX,
        originY: object.originY,
        points: object.points.map((p) => ({ x: p.x, y: p.y })),
        scaleX: object.scaleX,
        scaleY: object.scaleY,
        strokeWidth: object.strokeWidth,
        styleId: object.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.polygonWorkspace,
        version: object.version,
        visible: object.visible,
        width: object.width,
      },
    ];

    return {
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: object.detailScaleMultiplier,
      drawingId: object.drawingId,
      estimateId: object.estimateId,
      estimateLineItemId: undefined,
      id: object.groupId,
      multiPageId: object.multiPageId,
      order: object.order,
      sourceName: object.sourceName,
      subJobId: object.subJobId,
      totalIsoLength: undefined,
      user: { id: object.userId, name: object.userName },
      workspaceId: object.workspaceId,
      annotations,
    };
  }

  private fromRectangleAnnotationGroup(group: AnnotationGroup<RectangleAnnotation>): FabricRectangleAnnotation {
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
        baseStrokeDashArray: annotation.baseStrokeDashArray,
        baseVertexStroke: annotation.baseVertexStroke,
        customDescription: undefined,
        description: undefined,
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
        multiPageId: group.multiPageId,
        order: group.order,
        sourceName: group.sourceName,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        totalIsoLength: undefined,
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

  private toRectangleAnnotationGroup(object: FabricRectangleAnnotation): AnnotationGroup<RectangleAnnotation> {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(object);

    const annotations: Required<RectangleAnnotation>[] = [
      {
        angle: object.angle,
        area: object.area,
        baseFill: object.baseFill,
        baseStroke: object.baseStroke,
        baseStrokeDashArray: object.baseStrokeDashArray,
        baseVertexStroke: object.baseVertexStroke,
        drawingId: object.drawingId,
        groupId: object.groupId,
        groupType: AnnotationGroupType.rectangle,
        height: object.height,
        hidden: object.hidden,
        id: object.id,
        isIsometric: object.isIsometric,
        layerId: object.layerId,
        left: absoluteCoords.left,
        length: object.length,
        locked: object.locked,
        opacity: object.opacity,
        originX: object.originX,
        originY: object.originY,
        scaleX: object.scaleX,
        scaleY: object.scaleY,
        strokeWidth: object.strokeWidth,
        styleId: object.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.rectangle,
        version: object.version,
        visible: object.visible,
        width: object.width,
      },
    ];

    return {
      annotations,
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: object.detailScaleMultiplier,
      drawingId: object.drawingId,
      estimateId: object.estimateId,
      estimateLineItemId: undefined,
      id: object.groupId,
      multiPageId: object.multiPageId,
      order: object.order,
      sourceName: object.sourceName,
      subJobId: object.subJobId,
      totalIsoLength: undefined,
      user: { id: object.userId, name: object.userName },
      workspaceId: object.workspaceId,
    };
  }

  private fromRectangularWorkspaceAnnotationGroup(
    group: AnnotationGroup<RectangularWorkspaceAnnotation>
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
        baseStrokeDashArray: annotation.baseStrokeDashArray,
        baseVertexStroke: annotation.baseVertexStroke,
        customDescription: undefined,
        description: undefined,
        detailScale: annotation.detailScale,
        detailScaleMultiplier: group.detailScaleMultiplier,
        drawingId: annotation.drawingId,
        estimateId: group.estimateId,
        groupId: annotation.groupId,
        groupType: AnnotationGroupType.rectangularWorkspace,
        hidden: annotation.hidden,
        id: annotation.id,
        isIsometric: annotation.isIsometric,
        layerId: annotation.layerId,
        locked: annotation.locked,
        multiPageId: group.multiPageId,
        order: group.order,
        sourceName: group.sourceName,
        styleId: annotation.styleId,
        subJobId: group.subJobId,
        totalIsoLength: undefined,
        userId: group.user?.id,
        userName: group.user?.name,
        version: annotation.version,
        workspaceId: group.workspaceId,
      },
    };

    const result = new fabric.RectangleWorkspace(props.fabricProperties) as FabricRectangularWorkspaceAnnotation;

    Object.assign(result, props.annotationProperties);
    return result;
  }

  private toRectangularWorkspaceAnnotationGroup(
    object: FabricRectangularWorkspaceAnnotation
  ): AnnotationGroup<RectangularWorkspaceAnnotation> {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(object);

    const annotations: Required<RectangularWorkspaceAnnotation>[] = [
      {
        angle: object.angle,
        baseFill: object.baseFill,
        baseStroke: object.baseStroke,
        baseVertexStroke: object.baseVertexStroke,
        baseStrokeDashArray: object.baseStrokeDashArray,
        drawingId: object.drawingId,
        groupId: object.groupId,
        groupType: AnnotationGroupType.rectangularWorkspace,
        hidden: object.hidden,
        id: object.id,
        isIsometric: object.isIsometric,
        layerId: object.layerId,
        left: absoluteCoords.left,
        locked: object.locked,
        opacity: object.opacity,
        originX: object.originX,
        originY: object.originY,
        width: object.width,
        height: object.height,
        scaleX: object.scaleX,
        scaleY: object.scaleY,
        strokeWidth: object.strokeWidth,
        styleId: object.styleId,
        top: absoluteCoords.top,
        type: AnnotationType.rectangularWorkspace,
        version: object.version,
        visible: object.visible,
        label: object.label,
        detailScale: object.detailScale,
      },
    ];

    return {
      customDescription: undefined,
      description: undefined,
      detailScaleMultiplier: object.detailScaleMultiplier,
      drawingId: object.drawingId,
      estimateId: object.estimateId,
      estimateLineItemId: undefined,
      id: object.groupId,
      multiPageId: object.multiPageId,
      order: object.order,
      sourceName: object.sourceName,
      subJobId: object.subJobId,
      totalIsoLength: undefined,
      user: { id: object.userId, name: object.userName },
      workspaceId: object.workspaceId,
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
  fabricProperties: Omit<Intersection<UngroupedAnnotation<TAnnotation>, FabricOptions>, OmitKeys>;
  annotationProperties: Diff<UngroupedAnnotation<TAnnotation>, FabricOptions>;
};
