import { computed, Injectable } from '@angular/core';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import {
  AnnotationGroupType,
  DEFAULT_POINT_TEXT_BACKGROUND,
  DEFAULT_POINT_TEXT_COLOR,
  LATEST_ANNOTATION_VERSION,
} from '@hcworkspace/shared/estimating/annotations/model';
import { LinePatternProvider } from '@hcworkspace/shared/estimating/annotations/util';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import {
  FabricAvoidanceAreaAnnotation,
  FabricLinkedViewAnnotation,
  FabricNoteAnnotation,
  FabricPolygonWorkspaceAnnotation,
  FabricRectangularWorkspaceAnnotation,
  FabricReviewCircle,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import { fabric } from 'fabric';
import { Object as FabricObject } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import ActiveUser from '../+state/active-user';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Utilities from './utilities';
import { ObjectUtils } from './utilities.object';

/**
 * Builds objects for rendering on canvas.
 *
 * Takes objects physical parameters (radius, points, width, height, etc.) and optional set of parameters
 * (has defaults if parameters are not supplied) and adjusts some parameters to fix visibility issues.
 */
@Injectable({
  providedIn: 'root',
})
export class ObjectFactory {
  private readonly elevationValue = computed(() =>
    this.sharedGraphicalTakeoffFacade.isElevationEnabled()
      ? this.sharedGraphicalTakeoffFacade.adderOrElevationValue()
      : 0
  );

  constructor(
    private annotationLayersApi: AnnotationLayersApi,
    private annotationStylesApi: AnnotationStylesApi,
    private estimatesApi: EstimatesApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private translocoService: TranslocoService,
    private utilities: Utilities
  ) {}

  private getDefaults() {
    const style = this.annotationStylesApi.activeStyle();
    const linePattern = LinePatternProvider.getLinePatternFromLinePatternType(style.linePattern);

    const defaults = {
      baseFill: style.fillColor,
      baseStroke: style.lineColor,
      baseStrokeDashArray: linePattern.strokeDashArray,
      baseVertexStroke: style.pointColor,
      circleStyle: style.pointStyle,
      counted: true,
      customDescription: style.annotationDescription,
      description: this.sharedGraphicalTakeoffFacade.takeoffInProgress()?.itemDescription,
      elevation: this.elevationValue(),
      fill: style.fillColor,
      groupId: '',
      groupType: '',
      hidden: false,
      highlighterStroke: style.highlighterColor,
      highlighterWidth: style.highlighterWidth,
      id: '',
      industry: ActiveCanvas.industry,
      layerId: this.annotationLayersApi.activeLayerId(),
      left: 0,
      length: 0,
      linePattern,
      locked: false,
      multiPageId: null,
      opacity: style.opacity,
      ordinal: 0,
      pointText: null,
      pointTextBackground: DEFAULT_POINT_TEXT_BACKGROUND,
      pointTextColor: DEFAULT_POINT_TEXT_COLOR,
      radius: style.pointSize || 2,
      rawLength: 0,
      selectable: false,
      stroke: style.lineColor,
      strokeDashArray: linePattern.strokeDashArray,
      strokeWidth: style.strokeWidth,
      styleId: style.id,
      supportHover: false,
      symbolPointId: style.symbolPointId,
      systemId: '',
      top: 0,
      totalIsoLength: 0,
      version: LATEST_ANNOTATION_VERSION,
      vertexStroke: style.pointColor,
    };
    return Object.assign(this.getActiveProperties(), defaults);
  }

  getActiveProperties() {
    return {
      userId: ActiveUser.user.id,
      userName: ActiveUser.user.name,
      drawingId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
      isIsometric: this.sharedGraphicalTakeoffFacade.isIsometric(),
      estimateId: this.estimatesApi.selectedEstimateId(),
      subJobId: this.estimatesApi.selectedSubJob()?.id,
    };
  }

  //standard circle with optional connections
  buildCircle(options: any, left: number, top: number) {
    const properties = this.buildProperties(options);

    properties.left = left;
    properties.top = top;
    properties.stroke = properties.vertexStroke;

    const circle = new fabric.Circle(properties);
    this.utilities.setObjectSelectionBehavior(circle);
    return circle;
  }

  buildCircleForReview(options: Partial<FabricReviewCircle>, left: number, top: number, diameter: number) {
    const properties = this.buildProperties(options);

    if (properties.strokeWidth > 4) {
      properties.strokeWidth = 4;
    }
    if (diameter < 8) {
      diameter = 8;
    }

    properties.left = left;
    properties.top = top;
    properties.radius = diameter / 2;
    properties.stroke = properties.vertexStroke;
    properties.circleStyle = 'circle';

    const circle = new fabric.Circle(properties) as FabricReviewCircle;
    this.utilities.setObjectSelectionBehavior(circle);
    return circle;
  }

  // vertex that changes shape based on lineEnding property see object.amorphouseVertex.js
  buildAmorphousVertex(options: any, left: number, top: number) {
    const properties = this.buildProperties(options);

    if (properties.strokeWidth > 4) properties.strokeWidth = 4;

    properties.left = left;
    properties.top = top;
    properties.width = 25;
    properties.height = 25;
    properties.stroke = properties.vertexStroke;
    properties.strokeDashArray = null;

    var amorphousVertex = new fabric.AmorphousVertex(properties);
    this.utilities.setObjectSelectionBehavior(amorphousVertex);
    return amorphousVertex;
  }

  // vertex for polygon creation mostly deprecated
  buildPolyVertex(options: any, left: number, top: number, radius: number) {
    const properties = this.buildProperties(options);

    properties.left = left;
    properties.top = top;
    properties.radius = radius;

    var polyVertex = new fabric.PolyVertex(properties);
    return polyVertex;
  }

  // standard rectangle
  buildRectangle(options: any, top: number, left: number, width: number, height: number) {
    const properties = this.buildProperties(options);

    properties.top = top;
    properties.left = left;
    properties.width = width;
    properties.height = height;
    properties.stroke = properties.vertexStroke;

    var rectangle = new fabric.Rect(properties);
    return rectangle;
  }

  buildRectangleWorkspace(options: any, top: number, left: number) {
    const properties = this.buildProperties(options);

    properties.top = top;
    properties.left = left;
    properties.stroke = properties.vertexStroke;
    properties.label = this.getIndexedValue(
      this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.rectangleWorkspaceLabel'),
      'label',
      AnnotationGroupType.rectangularWorkspace
    );

    const rectangle = new fabric.RectangleWorkspace(properties);
    return rectangle as FabricRectangularWorkspaceAnnotation;
  }

  // standard line
  buildLine(options: any, points: number[]) {
    const properties = this.buildProperties(options);

    if (properties.strokeWidth > 20) properties.strokeWidth = 20;

    var line = new fabric.Line(points, properties);
    return line;
  }

  // triangle used as a vertex in arrow Line
  buildTriangle(options: any, angle: number, width: number, height: number) {
    const properties = this.buildProperties(options);

    properties.angle = angle;
    properties.width = width;
    properties.height = height;
    properties.stroke = properties.vertexStroke;

    var triangle = new fabric.Triangle(properties);
    return triangle;
  }

  // standard polygon
  buildPolygon(options, points) {
    const properties = this.buildPolygonProperties(options);

    var polygon = new fabric.Polygon(points, properties);
    return polygon;
  }

  buildPolygonWorkspace(options, points: [{ x: number; y: number }]): FabricPolygonWorkspaceAnnotation {
    const properties = this.buildPolygonProperties(options);
    properties.label = this.getIndexedValue(
      this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.polygonWorkspaceLabel'),
      'label',
      AnnotationGroupType.polygonWorkspace
    );

    const polygonWorkspace = new fabric.PolygonWorkspace(points, properties);
    return polygonWorkspace as FabricPolygonWorkspaceAnnotation;
  }

  buildAvoidanceArea(options, points: { x: number; y: number }[]): FabricAvoidanceAreaAnnotation {
    const properties = this.buildPolygonProperties(options);
    properties.customDescription = this.getIndexedValue(
      this.translocoService.translate('sharedGraphicalTakeoffFeature.takeoff.avoidanceArea'),
      'customDescription',
      AnnotationGroupType.avoidanceArea
    );

    const avoidanceArea = new fabric.AvoidanceArea(points, properties);
    return avoidanceArea as FabricAvoidanceAreaAnnotation;
  }

  buildNoteAnnotation(options: any, top: number, left: number, width: number, height: number) {
    const properties = this.buildProperties(options);

    properties.fill = '#ffff00';
    properties.backgroundColor = '#ffff00';
    properties.baseFill = '#ffff00';
    properties.top = top;
    properties.left = left;
    properties.width = width;
    properties.height = height;
    properties.stroke = '#000000';
    properties.baseStroke = '#000000';
    properties.strokeWidth = 0;
    properties.cornerStyle = 'circle';
    properties.fontSize = '18';
    properties.fontFamily = 'Helvetica';
    properties.text = ActiveCanvas.stickyNoteText;

    const note = new fabric.StickyNote(properties);
    return note as FabricNoteAnnotation;
  }

  buildLinkedView(options, radius: number = 12.5) {
    const properties = this.buildProperties(options);
    properties.radius = radius;
    const result = new fabric.LinkedView(properties);
    result.linkedView = { linkedViewUseRadius: true };
    return result as FabricLinkedViewAnnotation;
  }

  // path group for SVGs
  buildPathGroup(options: any, objects: FabricObject[], points: any) {
    const properties = this.buildProperties(options);

    properties.left = points.x;
    properties.top = points.y;

    var pathGroup = new fabric.Group(objects, properties);
    return pathGroup;
  }

  /**
   * Applies style and options (with highlighter specific constraints) to the given path object.
   */
  buildHighlighterPath(pathObj: fabric.Path, options: any) {
    const bundleOptions = this.buildProperties(options);

    bundleOptions.left = pathObj.left;
    bundleOptions.top = pathObj.top;
    bundleOptions.fill = null;
    bundleOptions.strokeWidth = bundleOptions.highlighterWidth;
    bundleOptions.baseStroke = bundleOptions.highlighterStroke;
    bundleOptions.stroke = bundleOptions.highlighterStroke;

    Object.assign(pathObj, bundleOptions);

    return pathObj;
  }

  /**
   * Applies style and options (with highlighter specific constraints) to the given path object.
   */
  buildPenPath(pathObj: fabric.Path, options: any) {
    const bundleOptions = this.buildProperties(options);

    bundleOptions.left = pathObj.left;
    bundleOptions.top = pathObj.top;
    bundleOptions.fill = null;

    Object.assign(pathObj, bundleOptions);

    return pathObj;
  }

  /**
   * Creates a unique value.
   */
  getIndexedValue(
    propertyValue: string,
    propertyName: string,
    groupType: AnnotationGroupType,
    excludeId: string = null
  ): string {
    const canvasObjects = ActiveCanvas.canvas.getObjects() as any[];
    const existingLabels = canvasObjects
      .filter((obj) => obj.groupType === groupType && obj.id !== excludeId)
      .map((obj) => obj[propertyName]);

    let finalValue: string;
    let alreadyExists: boolean;
    let index = 0;
    do {
      index++;
      finalValue = `${propertyValue} ${index}`;
      alreadyExists = existingLabels.some((label) => label === finalValue);
    } while (alreadyExists);

    return finalValue;
  }

  private buildProperties(options: any) {
    const properties = { ...this.getDefaults(), ...options };
    if (properties.id === '') {
      properties.id = ObjectUtils.generateGuid();
    }
    return properties;
  }

  private buildPolygonProperties(options) {
    const properties = this.buildProperties(options);

    properties.originX = 'left';
    properties.originY = 'top';
    // left and top are calculated on initialize based on given points
    // https://github.com/fabricjs/fabric.js/blob/v3.6.2/src/shapes/polyline.class.js#L79
    properties.left = undefined;
    properties.top = undefined;

    properties.stroke = properties.vertexStroke;

    return properties;
  }
}
