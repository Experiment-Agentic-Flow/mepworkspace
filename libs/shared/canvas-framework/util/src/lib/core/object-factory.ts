import { fabric } from 'fabric';
import { Object } from 'fabric/fabric-impl';
import * as $ from 'jquery';
import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import ActiveUser from '../+state/active-user';
import Utilities from './utilities';

/* 
  Fabric Namespace extensions  Prob need to move to custom object files
*/
declare global {
  namespace fabric {
    class AmorphousVertex {
      constructor(properties: any);
    }
    class PolyVertex {
      constructor(properties: any);
    }
    class RectangleWorkspace {
      constructor(properties: any);
    }
    class StickyNote {
      constructor(properties: any);
    }
    interface Image {
      angle: any;
      calcCoords: any;
      setAngle: any;
    }
    interface Object {
      resizeToScale();
      getBoundingBox();
    }
  }
}

/** Build objects for rendering on canvas
 * takes objects physical parameters (radius, points, width, height, etc...) and optional set of parameters
 * has defaults if parameters are not supplied. and adjusts some parameters to fix visibilty issues
 *
 * self.objects.
 *            getDefaults
 *            buildCircle
 *            buildCircleForReview
 *            buildAmorphousVertex
 *            buildPolyVertex
 *            buildRectangle
 *            buildRectangleWorkspace
 *            buildLine
 *            buildTriangle
 *            buildPolygon
 *            buildStickyNote
 *            buildPathGroup
 *            buildHighlighterPath
 *            buildPath
 */
export default class ObjectFactory {
  static getDefaults() {
    var defaults = {
      id: '',
      userId: ActiveUser.user.id,
      userName: ActiveUser.user.name,
      groupId: '',
      groupType: '',
      takeoffId: ActiveTool.tool.takeoffId,
      takeoffItem: ActiveTool.tool.takeoffItem,
      systemId: ActiveTool.tool.takeoffItem ? ActiveTool.tool.takeoffItem.configuredSystemId : '',
      picklistId: ActiveTool.tool.takeoffItem ? ActiveTool.tool.takeoffItem.picklistId : '',
      ordinal: 0,
      drawingId: ActiveCanvas.drawingId,
      jobId: ActiveCanvas.jobId,
      jobName: ActiveCanvas.jobName,
      left: 0,
      top: 0,
      fill: ActiveTool.properties.fill,
      baseFill: ActiveTool.properties.fill,
      stroke: ActiveTool.properties.stroke,
      baseStroke: ActiveTool.properties.stroke,
      vertexStroke: ActiveTool.properties.vertexStroke,
      baseVertexStroke: ActiveTool.properties.vertexStroke,
      strokeWidth: ActiveTool.properties.strokeWidth,
      radius: ActiveTool.properties.radius ? ActiveTool.properties.radius : 2,
      opacity: 1,
      selectable: false,
      locked: false,
      apprentice: false,
      counted: true,
      elevation: ActiveTool.properties.elevation,
      length: 0,
      rawLength: 0,
      isIsometric: ActiveCanvas.isIsoMode,
      isoLength: 0,
      detailScale: ActiveTool.properties.detailScale,
      linePattern: ActiveTool.properties.linePattern,
      strokeDashArray: ActiveTool.properties.linePattern.strokeDashArray,
      baseStrokeDashArray: ActiveTool.properties.linePattern.strokeDashArray,
      hidden: false,
      industry: ActiveCanvas.industry,
      layer: ActiveCanvas.layer,
      layerId: ActiveCanvas.layerId,
      styleId: ActiveTool.properties.id,
      version: ActiveCanvas.annotationVersion,
      supportHover: false,
    };
    return defaults;
  }

  //standard circle with optional connections
  static buildCircle(options: any, left: number, top: number) {
    const properties = this.buildProperties(options);

    if (properties.strokeWidth > 4) properties.strokeWidth = 4;

    properties.left = left;
    properties.top = top;
    properties.stroke = properties.vertexStroke;
    properties.baseVertexStroke = properties.vertexStroke;

    var circle = new fabric.Circle(properties);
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

  // rectangle for workspace concept, can have a different scale than the drawing
  static buildRectangleWorkspace(options: any, top: number, left: number, width: number, height: number) {
    const properties = this.buildProperties(options);

    properties.top = top;
    properties.left = left;
    properties.width = width;
    properties.height = height;
    properties.stroke = properties.vertexStroke;
    properties.baseStroke = properties.vertexStroke;
    if (ActiveTool.properties.label !== undefined) {
      properties.label = ActiveTool.properties.label;
    }

    var rectangle = new fabric.RectangleWorkspace(properties);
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
  static buildPolygon(options: any, left: number, top: number, points: any[]) {
    const properties = this.buildProperties(options);

    properties.left = left;
    properties.top = top;
    properties.stroke = properties.vertexStroke;
    properties.baseStroke = properties.vertexStroke;

    var polygon = new fabric.Polygon(points, properties);
    return polygon;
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

  // path group for SVGs
  static buildPathGroup(options: any, objects: Object[], points: any) {
    const properties = this.buildProperties(options);

    properties.left = points.x;
    properties.top = points.y;

    var pathGroup = new fabric.Group(objects, properties);
    return pathGroup;
  }

  /**
   * Applies style and options (with highlighter specific constraints) to the given path object.
   */
  static buildHighlighterPath(pathObj: any, options: any) {
    pathObj = this.buildPath(pathObj, options);

    const color = Utilities.convertHexToRGBA(pathObj.stroke, 40);
    pathObj.stroke = color;
    pathObj.baseStroke = color;

    const width = pathObj.strokeWidth < 10 ? 10 : pathObj.strokeWidth;
    pathObj.strokeWidth = width;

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

  static buildProperties(options: any) {
    // use jquery.extend to merge options object with defaults object and create our object properties
    // we want a new object or defaults would change and that wouldn't really make it full of defaults now would it?
    // defaults are stored in a function so they won't be executed at load time and cause an error if utils hasn't loaded yet
    const properties = $.extend({}, this.getDefaults(), options);
    if (properties.id === '') {
      properties.id = Utilities.generateGuid();
    }
    return properties;
  }
}
