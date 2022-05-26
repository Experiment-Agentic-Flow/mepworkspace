import { fabric } from 'fabric';
import { Object as FabricObject } from 'fabric/fabric-impl';
import { AnnotationsConstants, ObjectUtils, StyleConstants } from '@hcworkspace/shared/annotations/util';
import * as $ from 'jquery';
import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import ActiveUser from '../+state/active-user';
import Config from '../config/config';
import Constants from '../config/constants';
import Utilities from './utilities';

/**
 * Builds objects for rendering on canvas.
 *
 * Takes objects physical parameters (radius, points, width, height, etc.) and optional set of parameters
 * (has defaults if parameters are not supplied) and adjusts some parameters to fix visibilty issues.
 */
export class ObjectFactory {
  static getDefaults() {
    const defaults = {
      id: '',
      groupId: '',
      groupType: '',
      takeoffId: ActiveTool.tool.takeoffId,
      takeoffItem: ActiveTool.tool.takeoffItem,
      systemId: ActiveTool.tool.takeoffItem ? ActiveTool.tool.takeoffItem.configuredSystemId : '',
      picklistId: ActiveTool.tool.takeoffItem ? ActiveTool.tool.takeoffItem.picklistId : '',
      ordinal: 0,
      left: 0,
      top: 0,
      fill: ActiveTool.properties.fill,
      baseFill: ActiveTool.properties.fill,
      stroke: ActiveTool.properties.stroke,
      highlighterStroke: ActiveTool.properties.highlighterStroke,
      baseStroke: ActiveTool.properties.stroke,
      vertexStroke: ActiveTool.properties.vertexStroke,
      baseVertexStroke: ActiveTool.properties.vertexStroke,
      strokeWidth: ActiveTool.properties.strokeWidth,
      highlighterWidth: ActiveTool.properties.highlighterWidth,
      radius: ActiveTool.properties.radius ? ActiveTool.properties.radius : 2,
      opacity: ActiveTool.properties.opacity,
      selectable: false,
      locked: false,
      apprentice: false,
      counted: true,
      elevation: ActiveTool.properties.elevation,
      length: 0,
      rawLength: 0,
      totalIsoLength: 0,
      detailScale: ActiveTool.properties.detailScale,
      linePattern: ActiveTool.properties.linePattern,
      strokeDashArray: ActiveTool.properties.linePattern.strokeDashArray,
      baseStrokeDashArray: ActiveTool.properties.linePattern.strokeDashArray,
      hidden: false,
      industry: ActiveCanvas.industry,
      layer: ActiveCanvas.layer,
      layerId: ActiveTool.properties.layerId,
      styleId: ActiveTool.properties.styleId,
      version: ActiveCanvas.annotationVersion,
      supportHover: false,
      circleStyle: ActiveTool.properties.circleStyle,
      symbolPointId: ActiveTool.properties.symbolPointId,
      pointText: null,
      multiPageId: null,
    };
    return Object.assign(ObjectFactory.getActiveProperties(), defaults);
  }

  static getActiveProperties() {
    return {
      userId: ActiveUser.user.id,
      userName: ActiveUser.user.name,
      drawingId: ActiveCanvas.drawingId,
      isIsometric: Boolean(ActiveCanvas.isIsoMode),
      jobId: ActiveCanvas.jobId,
      jobName: ActiveCanvas.jobName,
      subJobId: ActiveCanvas.subJobId,
    };
  }

  //standard circle with optional connections
  static buildCircle(options: any, left: number, top: number) {
    const properties = this.buildProperties(options);

    properties.left = left;
    properties.top = top;
    properties.stroke = properties.vertexStroke;
    properties.baseVertexStroke = properties.vertexStroke;

    const circle = new fabric.Circle(properties);
    Utilities.setObjectSelectionBehavior(circle);
    return circle;
  }

  //simple circle with no connections used for search results preview
  static buildCircleForReview(options: any, left: number, top: number, radius: number) {
    const properties = this.buildProperties(options);

    if (properties.strokeWidth > 4) properties.strokeWidth = 4;

    properties.left = left;
    properties.top = top;
    properties.radius = radius / 2;
    properties.stroke = properties.vertexStroke;
    properties.baseVertexStroke = properties.vertexStroke;
    properties.circleStyle = 'circle';

    var circle = new fabric.Circle(properties);
    Utilities.setObjectSelectionBehavior(circle);
    return circle;
  }

  // vertex that changes shape based on lineEnding property see object.amorphouseVertex.js
  static buildAmorphousVertex(options: any, left: number, top: number) {
    const properties = this.buildProperties(options);

    if (properties.strokeWidth > 4) properties.strokeWidth = 4;

    properties.left = left;
    properties.top = top;
    properties.width = 25;
    properties.height = 25;
    properties.stroke = properties.vertexStroke;
    properties.strokeDashArray = null;
    properties.baseVertexStroke = properties.vertexStroke;

    var amorphousVertex = new fabric.AmorphousVertex(properties);
    Utilities.setObjectSelectionBehavior(amorphousVertex);
    return amorphousVertex;
  }

  // vertex for polygon creation mostly deprecated
  static buildPolyVertex(options: any, left: number, top: number, radius: number) {
    const properties = this.buildProperties(options);

    properties.left = left;
    properties.top = top;
    properties.radius = radius;

    var polyVertex = new fabric.PolyVertex(properties);
    return polyVertex;
  }

  // standard rectangle
  static buildRectangle(options: any, top: number, left: number, width: number, height: number) {
    const properties = this.buildProperties(options);

    properties.top = top;
    properties.left = left;
    properties.width = width;
    properties.height = height;
    properties.stroke = properties.vertexStroke;
    properties.baseStroke = properties.vertexStroke;

    var rectangle = new fabric.Rect(properties);
    return rectangle;
  }

  static buildRectangleWorkspace(options: any, top: number, left: number) {
    const properties = this.buildProperties(options);

    properties.top = top;
    properties.left = left;
    properties.stroke = properties.vertexStroke;
    properties.baseStroke = properties.vertexStroke;
    properties.label = this.getWorkspaceIndexedLabel(
      properties.label,
      AnnotationsConstants.GROUP_TYPE.rectangleWorkspace
    );

    const rectangle = new fabric.RectangleWorkspace(properties);
    return rectangle;
  }

  // standard line
  static buildLine(options: any, points: number[]) {
    const properties = this.buildProperties(options);

    if (properties.strokeWidth > 20) properties.strokeWidth = 20;

    var line = new fabric.Line(points, properties);
    return line;
  }

  // triangle used as a vertex in arrow Line
  static buildTriangle(options: any, angle: number, width: number, height: number) {
    const properties = this.buildProperties(options);

    properties.angle = angle;
    properties.width = width;
    properties.height = height;
    properties.stroke = properties.vertexStroke;
    properties.baseStroke = properties.vertexStroke;

    var triangle = new fabric.Triangle(properties);
    return triangle;
  }

  // standard polygon
  static buildPolygon(options, points) {
    const properties = this.buildPolygonProperties(options);

    var polygon = new fabric.Polygon(points, properties);
    return polygon;
  }

  static buildPolygonWorkspace(options, points: [{ x: number; y: number }]) {
    const properties = this.buildPolygonProperties(options);
    properties.label = this.getWorkspaceIndexedLabel(
      properties.label,
      AnnotationsConstants.GROUP_TYPE.polygonWorkspace
    );

    const polygonWorkspace = new fabric.PolygonWorkspace(points, properties);
    return polygonWorkspace;
  }

  // standard sticky note with hard coded fonts (TODO make fonts configurable)
  static buildStickyNote(options: any, top: number, left: number, width: number, height: number) {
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

    var sticky = new fabric.StickyNote(properties);
    return sticky;
  }

  static buildLinkedView(options) {
    const properties = this.buildProperties(options);
    // properties.left = pCoords.x;
    // properties.top = pCoords.y;

    const result = new fabric.LinkedView(options);
    return result;
  }

  // path group for SVGs
  static buildPathGroup(options: any, objects: FabricObject[], points: any) {
    const properties = this.buildProperties(options);

    properties.left = points.x;
    properties.top = points.y;

    var pathGroup = new fabric.Group(objects, properties);
    return pathGroup;
  }

  /**
   * Applies style and options (with highlighter specific constraints) to the given path object.
   */
  static buildHighlighterPath(pathObj: fabric.Path, options: any) {
    const bundleOptions = this.buildProperties(options);

    bundleOptions.left = pathObj.left;
    bundleOptions.top = pathObj.top;
    bundleOptions.fill = null;
    bundleOptions.strokeWidth = bundleOptions.strokeWidth < 10 ? 10 : bundleOptions.strokeWidth;
    bundleOptions.baseStroke = bundleOptions.highlighterStroke
      ? bundleOptions.highlighterStroke
      : bundleOptions.baseStroke;

    Object.assign(pathObj, bundleOptions);

    return pathObj;
  }

  /**
   * Applies style and options to the given path object.
   */
  static buildPath(pathObj: any, options: any) {
    const bundleOptions = this.buildProperties(options);

    pathObj.id = bundleOptions.id;
    pathObj.groupId = bundleOptions.groupId;
    pathObj.groupType = bundleOptions.groupType;
    pathObj.layer = bundleOptions.layer;
    pathObj.industry = bundleOptions.industry;
    pathObj.userName = bundleOptions.userName;
    pathObj.userId = bundleOptions.userId;
    pathObj.jobId = bundleOptions.jobId;
    pathObj.jobName = bundleOptions.jobName;
    pathObj.stroke = bundleOptions.stroke;
    pathObj.baseStroke = bundleOptions.baseStroke;
    pathObj.strokeWidth = bundleOptions.strokeWidth;
    pathObj.linePattern = { strokeDashArray: null };

    pathObj.dirty = true;
    return pathObj;
  }

  /**
   * Creates a unique label for a workspace.
   */
  static getWorkspaceIndexedLabel(label: string, groupType: string, excludeId: string = null) {
    if (ActiveTool.properties.label) {
      label = ActiveTool.properties.label;
    }

    const canvasObjects = ActiveCanvas.canvas.getObjects() as any[];
    const existingLabels = canvasObjects
      .filter((obj) => obj.groupType === groupType && obj.id !== excludeId)
      .map((obj) => obj.label);

    let finalLabel: string;
    let alreadyExists: boolean;
    let index = 0;
    do {
      index++;
      finalLabel = `${label} ${index}`;
      alreadyExists = existingLabels.some((label) => label === finalLabel);
    } while (alreadyExists);

    return finalLabel;
  }

  private static buildProperties(options: any) {
    // use jquery.extend to merge options object with defaults object and create our object properties
    // we want a new object or defaults would change and that wouldn't really make it full of defaults now would it?
    // defaults are stored in a function so they won't be executed at load time and cause an error if utils hasn't loaded yet
    const properties = $.extend({}, this.getDefaults(), options);
    if (properties.id === '') {
      properties.id = ObjectUtils.generateGuid();
    }
    return properties;
  }

  private static buildPolygonProperties(options) {
    const properties = this.buildProperties(options);

    properties.originX = 'left';
    properties.originY = 'top';
    // left and top are calculated on initialize based on given points
    // https://github.com/fabricjs/fabric.js/blob/v3.6.2/src/shapes/polyline.class.js#L79
    properties.left = undefined;
    properties.top = undefined;

    properties.stroke = properties.vertexStroke;
    properties.baseStroke = properties.vertexStroke;

    return properties;
  }
}
