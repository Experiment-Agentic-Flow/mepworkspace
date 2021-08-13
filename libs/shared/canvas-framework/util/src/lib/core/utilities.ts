import { fabric } from 'fabric';
import { Object } from 'fabric/fabric-impl';
import _ from 'lodash';
import Config from '../config/config';
import ActiveTool from '../+state/active-tool';
import Calculate from './calculate';
import CallbackHandler from './callback-handler';
import Connection, { ObjectConnection } from './connection';
import Decoration from './decoration';
import ActiveCanvas from '../+state/active-canvas';
import Selector from './selector';
import { AnnotationsConstants, StyleConstants } from '@hcworkspace/shared/annotations/util';
import Constants from '../config/constants';
import ActiveRun from '../+state/active-run';

export default class Utilities {
  /**
   * Helper function to set a group of objects selection behavior
   * @param {objects} the objects to define selection behavior of.
   */
  static setObjectsSelectionBehavior(objects: Object[]) {
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        this.setObjectSelectionBehavior(objects[obj]);
      }
    }
  }

  /**
   * Sets the behavior of an object when it's selected, controls selection border style, selectable state and how much of the object can be modified.
   * @param {objects} the object to configure.
   */
  static setObjectSelectionBehavior(object: any) {
    object.perPixelTargetFind = true;
    object.hasControls = object.hasBorders = true;
    object.selectable = true;

    if (object.specialType === 'crossPoint' || object.specialType) object.selectable = false;

    var selectStyle = StyleConstants.SELECT_STYLE.unlinked;

    if (object.takeoffId) {
      selectStyle = StyleConstants.SELECT_STYLE.linked;
    }
    if (object.apprentice) {
      selectStyle = StyleConstants.SELECT_STYLE.apprentice;
    }

    object.set({
      borderColor: selectStyle.border,
      cornerColor: selectStyle.corner,
      cornerSize: selectStyle.cornerSize,
      borderScaleFactor: selectStyle.borderScaleFactor,
      transparentCorners: false,
      padding: selectStyle.padding,
      borderDashArray: selectStyle.borderDashArray,
    });

    switch (object.type) {
      case 'circle':
      case 'amorphousVertex':
      case 'rect':
        if (
          object.groupType !== 'connectedLine' &&
          object.groupType !== 'dimensionLine' &&
          object.groupType !== 'pointGroup' &&
          object.groupType !== 'searchResults' &&
          object.groupType !== AnnotationsConstants.GROUP_TYPE.highlighterLine
        ) {
          object.hasControls = object.hasBorders = true;
          object.lockScalingX = false;
          object.lockScalingY = false;
        } else {
          object.hasControls = object.hasBorders = false;
          object.lockRotation = true;
          object.lockScalingX = true;
          object.lockScalingY = true;
          object.hasRotatingPoint = false;
        }
        break;
      case 'group':
        object.hasControls = object.hasBorders = true;
        object.perPixelTargetFind = false;
        object.lockScalingX = false;
        object.lockScalingY = false;
        break;
      case 'triangle':
      case 'polyVertex':
        object.hasControls = false;
        object.lockRotation = true;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.hasRotatingPoint = false;
        break;
      case 'line':
        object.lockRotation = true;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.hasRotatingPoint = false;
        object.lockMovementY = object.lockMovementX = true;
        object.hasControls = object.hasBorders = false;
        object.perPixelTargetFind = true; //this could be problematic
        break;
      case 'rectangleWorkspace':
      case 'stickyNote':
        object.hasControls = object.hasBorders = true;
        break;
      case 'polygonWorkspace':
        object.hasControls = object.hasBorders = false;
        object.objectCaching = false;
        object.hasRotatingPoint = false;
        object.lockScalingX = true;
        object.lockScalingY = true;
        break;
    case 'polygon':
        object.hasControls = object.hasBorders = false;
        object.objectCaching = false;
        object.hasRotatingPoint = false;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.lockRotation = true;
        break;
      default:
        object.hasControls = object.hasBorders = false;
        break;
    }
    if (object.reviewCircle) {
      object.lockMovementY = object.lockMovementX = true;
      object.selectable = false;
    }

    if (object.type === 'polygon') {
      object.objectCaching = false;
    }

    if (object.type === 'circle' && object.groupType === 'arrow') {
      object.lockRotation = true;
      object.lockScalingX = true;
      object.lockScalingY = true;
      object.hasRotatingPoint = false;
      object.hasControls = false;
    }
  }

  /**
   * Selects a group of objects by id, setting them active, displaying shadows and decorations
   * @param {groupId} id.
   */
  static selectObjectsByGroup(groupId: string) {
    if (!groupId) {
      return;
    }

    const group = Selector.getObjectGroup(groupId.toLowerCase());
    ActiveCanvas.activeSelectionGroupId = groupId;

    group.forEach((obj) => {
      obj.set('active', true);

      Utilities.updateSelectedObjectDecorations(obj);

      obj.set('shadow', new fabric.Shadow(Utilities.drawShadow(Config.SELECT_SHADOW)));
    });
    return group;
  }

  private static updateSelectedObjectDecorations(obj) {
    if (obj.type === 'line' && obj.isIsometric && obj.decorations && obj.decorations.length > 0) {
      obj.showDecorations(false);
      obj.decorations = null;
    }

    if ([AnnotationsConstants.GROUP_TYPE.highlighterLine, 'arrow'].includes(obj.groupType)) {
      return;
    }

    let showDecorations = false;
    if (obj.type === 'line') {
      const isDimensionLine = obj.groupType === 'dimensionLine';
      if ((isDimensionLine || Config.showSegmentLength) && obj.counted && obj.length > 0) {
        if (!obj.decorations) {
          const lengthText = !obj.isIsometric ? obj.length + Config.DRAWINGSCALE.drawingUoM.abbreviation : obj.isoText;
          const lengthTextObj = Decoration.drawLengthText(lengthText, { groupType: obj.groupType });
          Decoration.attach(obj, lengthTextObj, isDimensionLine);
        }

        showDecorations = true;
      }
    } else if (obj.type === 'circle') {
      if (obj.decorations && obj.decorations.length > 0) {
        const containsAdderOrElevation = obj.adder || obj.elevation;
        if (containsAdderOrElevation) {
          showDecorations = true;
        }
      }
    }

    if (showDecorations) {
      obj.updateDecorations();
      obj.visibleDecorations = true;
      obj.showDecorations(true);
    }
  }

  /**
   * Clears selected objects by groupId
   * @param {groupId} id.
   */
  static deselectObjectsByGroup(groupId: string) {
    if (groupId) {
      var group = Selector.getObjectGroup(groupId.toLowerCase());
      ActiveCanvas.activeSelectionGroupId = '';
      for (var item in group) {
        if (group.hasOwnProperty(item)) {
          if (group[item].decorations) {
            group[item].showDecorations(false);
          }
          if ((group[item].counted && group[item].takeoffId) || !this.isObjectTakeoffType(group[item]))
            group[item].set('shadow', null);
          else if (Config.renderShadows)
            group[item].set('shadow', new fabric.Shadow(this.drawShadow(Config.UNLINKED_SHADOW)));
          else group[item].set('shadow', null);
        }
      }
      return group;
    }
  }

  static selectObjectsByTakeoff(takeoffId: string) {
    var group = Selector.getObjectsByTakeoffId(takeoffId);

    for (var item in group) {
      if (group.hasOwnProperty(item)) {
        this.selectObjectsByGroup(group[0].groupId);
      }
    }
    return group;
  }

  static getDetailScale(
    object: any
  ): {
    detailScaleMultiplier?: number;
    workspaceId: string;
  } {
    var detailScale = {
      detailScaleMultiplier: null,
      workspaceId: '',
    };
    var workspaces = ActiveCanvas.canvas.getObjects('rectangleWorkspace') as any;

    for (var space in workspaces) {
      if (workspaces.hasOwnProperty(space)) {
        if (workspaces[space].intersectsWithObject(object) || object.isContainedWithinObject(workspaces[space])) {
          if (workspaces[space].detailScale) {
            if (workspaces[space].detailScale.screenUoM) {
              detailScale.detailScaleMultiplier = Calculate.getScaleMultiplier(workspaces[space].detailScale);
              detailScale.workspaceId = workspaces[space].id;
            }
          }
        }
      }
    }

    return detailScale;
  }

  static getObjectsWorkspace(object: any) {
    // add different types when we support them
    // TODO add support for hover cursor
    var newWorkspaceId = '';
    var detailScaleMultiplier = {};
    var workspaces = ActiveCanvas.canvas.getObjects('rectangleWorkspace') as any;
    for (var space in workspaces) {
      if (workspaces.hasOwnProperty(space)) {
        if (workspaces[space].intersectsWithObject(object) || object.isContainedWithinObject(workspaces[space])) {
          newWorkspaceId = workspaces[space].id;
          if (workspaces[space].detailScale !== undefined) {
            if (workspaces[space].detailScale.screenUoM) {
              detailScaleMultiplier = Calculate.getScaleMultiplier(workspaces[space].detailScale);
            }
          }
        }
      }
    }

    if (object.workspaceId !== newWorkspaceId) {
      object.workspaceId = newWorkspaceId;
      object.detailScaleMultiplier = detailScaleMultiplier;
    }

    if (!object.workspaceId) {
      object.workspaceId = '';
      object.detailScaleMultiplier = null;
    }
  }

  static resetActiveTool() {
    ActiveTool.setDefaultTool();
    CallbackHandler.invokeCreateForegroundCanvasCallback(false);
    ActiveCanvas.canvas.defaultCursor = 'grab';
    ActiveCanvas.canvas.hoverCursor = 'move';
    ActiveCanvas.foregroundCanvas.defaultCursor = 'grab';
    ActiveCanvas.foregroundCanvas.hoverCursor = 'move';
    ActiveRun.inProgress = false;

    if (ActiveCanvas.canvas.isDrawingMode === true) {
      ActiveCanvas.canvas.isDrawingMode = false;
    }
    this.enableAll();
    let callbackArgs = {
      name: Constants.CALLBACK.toolChangedCallBack,
      type: 'notify',
      data: { tool: ActiveTool.tool, activeToolId: null },
    };
    CallbackHandler.invoke(callbackArgs);
  }

  static enableAll() {
    ActiveCanvas.canvas.selection = true;
    ActiveCanvas.readOnly = false;
    ActiveCanvas.selection = false;
    var objects = ActiveCanvas.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        this.setObjectSelectionBehavior(objects[obj]);
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  static clearSelection() {
    ActiveCanvas.canvas.selection = false;
    ActiveCanvas.canvas.discardActiveObject();
    this.deselectObjectsByGroup(ActiveCanvas.activeSelectionGroupId);
    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * set hover cursor for each controls of canvas;
   * @param tool - the 'tool' property from tools of the toolbar; if the 'tool' param is null or undefine then the value of hoverCursor property for each control
   * of canvas is the value of hoverCursor canvas property
   */
  static setHoverCursor(tool: any) {
    var objects = ActiveCanvas.canvas.getObjects();
    var hoverCursor = tool && tool.hoverCursor ? tool.hoverCursor : ActiveCanvas.canvas.hoverCursor;

    for (var i = 0; i < objects.length; i++) {
      objects[i].hoverCursor = hoverCursor;
    }

    ActiveCanvas.canvas.requestRenderAll();
  }

  static setCursors(defaultCursor: string, hoverCursor: string) {
    ActiveCanvas.canvas.defaultCursor = defaultCursor;
    ActiveCanvas.foregroundCanvas.defaultCursor = defaultCursor;
    ActiveCanvas.canvas.hoverCursor = hoverCursor;
    ActiveCanvas.foregroundCanvas.hoverCursor = hoverCursor;
  }

  static drawShadow(options: any) {
    return {
      color: options.color || 'rgba(0,0,0,0.8)',
      blur: options.blur,
      offsetX: options.offsetX,
      offsetY: options.offsetY,
      affectStroke: options.affectStroke,
    };
  }

  static convertHexToRGBA(hex: string, opacity: number) {
    if (hex.length > 7) return hex;

    hex = hex.replace('#', '');
    var r = parseInt(hex.substring(0, 2), 16);
    var g = parseInt(hex.substring(2, 4), 16);
    var b = parseInt(hex.substring(4, 6), 16);

    return `rgba(${r},${g},${b},${opacity})`;
  }

  static shadeColor(color: string, percent: number) {
    var f = parseInt(color.slice(1), 16),
      t = percent < 0 ? 0 : 255,
      p = percent < 0 ? percent * -1 : percent,
      R = f >> 16,
      G = (f >> 8) & 0x00ff,
      B = f & 0x0000ff;
    return (
      '#' +
      (
        0x1000000 +
        (Math.round((t - R) * p) + R) * 0x10000 +
        (Math.round((t - G) * p) + G) * 0x100 +
        (Math.round((t - B) * p) + B)
      )
        .toString(16)
        .slice(1)
    );
  }

  static setObjectSpecialStyle(object: any) {
    //TODO rethink this for supporting apps with different style reqs
    //inject style rules with canvas config?
    //Rules
    //Objects can be takeoff or not takeoff
    //takeoff = full color no shadow
    //no changing dashed line appearence
    //non takeoff = semi transparent with shadow
    //disconnected behavior is the same for both using the counted property.
    //disconnected style is 1% visibility on the line and 5% on the circle
    //shadows are still displayed via self.renderShadow

    if (object.type === 'text') return;

    var objectStyles = readObjectStyles(object);

    if (Config.renderShadows && objectStyles.isTakeoff && objectStyles.counted && !objectStyles.linked)
      object.set('shadow', new fabric.Shadow(this.drawShadow(Config.UNLINKED_SHADOW)));
    else object.set('shadow', null);

    //takeoff
    if (objectStyles.isTakeoff && !objectStyles.counted) {
      //disconnected (uncounted) takeoff object
      objectStyles.stroke = this.convertHexToRGBA(objectStyles.stroke, 0.01);
      objectStyles.fill = this.convertHexToRGBA(objectStyles.fill, StyleConstants.STYLE_OPTIONS.fillOpacity);
    } else if (objectStyles.isTakeoff && !objectStyles.linked) {
      //unlinked takeoff object
      objectStyles.stroke = this.convertHexToRGBA(objectStyles.stroke, StyleConstants.STYLE_OPTIONS.unlinkedOpacity);
      objectStyles.fill = this.convertHexToRGBA(objectStyles.fill, StyleConstants.STYLE_OPTIONS.unlinkedOpacity);
    }

    // non take off objects
    if (
      !objectStyles.isTakeoff &&
      ((object.groupType !== 'arrow' && object.type === 'circle') ||
        object.type === 'rectangleWorkspace' ||
        object.type === 'polygonWorkspace' ||
        object.type === 'rect' ||
        object.type === 'polygon' ||
        object.groupType === 'searchBox')
    ) {
      objectStyles.fill = this.convertHexToRGBA(objectStyles.fill, StyleConstants.STYLE_OPTIONS.fillOpacity);
    }

    object.set({
      stroke: object.type === 'amorphousVertex' ? objectStyles.vertexStroke : objectStyles.stroke,
      fill: objectStyles.fill,
      strokeDashArray: objectStyles.strokeDashArray,
    });

    function readObjectStyles(object: any) {
      var objectStyles = {
        stroke: '#000000',
        vertexStroke: '#000000',
        fill: '#000000',
        strokeDashArray: null,
        isTakeoff: false,
        linked: false,
        counted: false,
      };

      // fall back support for old objects
      // if old object does not have base properties just use the existing one
      objectStyles.stroke = object.stroke ? object.stroke : objectStyles.stroke;
      objectStyles.vertexStroke = object.stroke ? object.stroke : objectStyles.stroke;
      objectStyles.fill = object.fill ? object.fill : objectStyles.fill;
      objectStyles.strokeDashArray = object.strokeDashArray ? object.strokeDashArray : objectStyles.strokeDashArray;

      if (object.groupType === 'highlighter') {
        objectStyles.fill = '';
      }

      if (object.baseStroke) {
        objectStyles.stroke = object.baseStroke;
      }
      if (object.baseFill) {
        objectStyles.fill = object.baseFill;
      }
      if (object.baseStrokeDashArray) {
        objectStyles.strokeDashArray = object.baseStrokeDashArray;
      }

      if (object.baseVertexStroke) {
        objectStyles.vertexStroke = object.baseVertexStroke;
      }

      if (object.type === 'circle') {
        objectStyles.stroke = object.baseVertexStroke; // circles can be different colors
      }

      if (object.type === 'path-group') {
      }

      if (object.type === 'circle' && (object.groupType === 'connectedLine' || object.radius < 15)) {
        objectStyles.strokeDashArray = null;
      }

      if (object.takeoffId) objectStyles.linked = true;

      objectStyles.counted = object.counted;

      objectStyles.isTakeoff = Utilities.isObjectTakeoffType(object);

      return objectStyles;
    }
  }

  static isObjectTakeoffType(object: any) {
    switch (object.groupType) {
      case 'connectedLine':
      case 'pointGroup':
      case 'searchResults':
        return true;
      case 'arrow':
      case 'rectangle':
      case 'circle':
      case 'connectedPolygon':
        return false;
      default:
        return false;
    }
  }

  static getObjectGroupCounts(group: any) {
    var count = 0;
    var countedCount = 0;
    var length = 0;
    var countedLength = 0;
    var segments = 0;
    var countedSegments = 0;
    var hasAdders = false;
    var selAdderValue = 0;
    var adderCounts: Array<number> = [];
    var i = 0;
    group = _.sortBy(group, 'ordinal'); //always count groups in an ordinal order
    for (var obj in group) {
      if (group.hasOwnProperty(obj)) {
        i++;
        let thisObject = group[obj];
        let hasLength = thisObject.length && thisObject.length > 0;
        let addCountedLength = hasLength && thisObject.groupType !== 'pointGroup';

        if (thisObject.groupType === 'connectedLine' && !thisObject.type.endsWith('line')) {
          addCountedLength = false;
        }

        if (addCountedLength) {
          length += thisObject.length;
          countedLength += thisObject.length;
        }

        if (!thisObject.elevation) {
          thisObject.elevation = 0;
        }

        //only start counting elevation at the second circle
        if (i >= 2) {
          if (
            thisObject.type === 'circle' &&
            thisObject.groupType === 'connectedLine' &&
            thisObject.elevation !== undefined &&
            thisObject.elevation !== null
          ) {
            var delta = 0;
            if (group.length > 2 && i >= 2) {
              delta = Math.abs(thisObject.elevation - group[i - 2].elevation);
            } else {
              //  delta = Math.abs(thisObject.elevation); first point elevation doesn't get added
            }
            length += delta;
            if (thisObject.counted) {
              countedLength += delta;
              //if point is at an elevation change it counts as 2
              if (delta > 0) countedCount++; //elevation change points count as 2
            }
          }
        }

        if (
          thisObject.type === 'circle' &&
          thisObject.groupType === 'connectedLine' &&
          thisObject.adder &&
          thisObject.adder > 0
        ) {
          hasAdders = true;
          if (adderCounts[thisObject.adder]) adderCounts[thisObject.adder] += thisObject.adder;
          else adderCounts[thisObject.adder] = thisObject.adder;

          selAdderValue = thisObject.adder;
          length += thisObject.adder;
          countedLength += thisObject.adder;
        }

        if (thisObject.type === 'circle') {
          count++;
          if (thisObject.counted) {
            countedCount++;
          }
        }
        if (thisObject.type === 'line') {
          segments++;
          if (thisObject.counted) {
            countedSegments++;
          }
        }
      }
    }

    var groupCount = {
      totalCount: count,
      countedCount: countedCount,
      totalSegments: segments,
      countedSegments: countedSegments,
      totalLength: length,
      countedLength: countedLength,
      adderCounts: adderCounts,
    };
    return groupCount;
  }

  static getCMUoM(value: any) {
    if (value.name === 'Centimeters') {
      return true;
    } else {
      return false;
    }
  }

  static getInUoM(value: any) {
    if (value.name === 'Inches') {
      return true;
    } else {
      return false;
    }
  }

  static getFtUoM(value: any) {
    if (value.name === 'Feet') {
      return true;
    } else {
      return false;
    }
  }

  static getMUoM(value: any) {
    if (value.name === 'Meters') {
      return true;
    } else {
      return false;
    }
  }

  static isDisconnectedGroupValid(object: any) {
    var disconnectedGroups = [];
    var disconnectedGroup = { lines: 0, circles: [] };
    var connectedObjects = Selector.getObjectGroup(object.groupId);

    for (var i = 0; i < connectedObjects.length; i++) {
      if (connectedObjects[i].type === 'line' && connectedObjects[i].counted) {
        disconnectedGroup.lines++;
      } else if (connectedObjects[i].type === 'line' && !connectedObjects[i].counted) {
        disconnectedGroups.push(disconnectedGroup);
        disconnectedGroup = { lines: 0, circles: [] };
      } else if (connectedObjects[i].type === 'circle') {
        disconnectedGroup.circles.push(connectedObjects[i]);
      }
    }

    disconnectedGroups.push(disconnectedGroup);

    for (var j = 0; j < disconnectedGroups.length; j++) {
      for (var k = 0; k < disconnectedGroups[j].circles.length; k++) {
        if (disconnectedGroups[j].circles[k].id === object.id) {
          if (disconnectedGroups[j].lines <= 1) {
            return false;
          }
        }
      }
    }

    return true;
  }

  static canObjectBeDeleted(object: any) {
    if (object.multiDrawingLink) {
      CallbackHandler.invoke({
        name: Constants.CALLBACK.notifyActionPreventedCallBack,
        type: 'notify',
        data: { message: 'You cannot delete a linked point to a run on another drawing.' },
      });
      return false;
    }

    //if we're down to 2 points in a connected line, they can't delete any more points.
    var connectedObjects = Selector.getObjectGroup(object.groupId);

    if (!connectedObjects || connectedObjects[0] === undefined) {
      CallbackHandler.invoke({
        name: Constants.CALLBACK.notifyActionPreventedCallBack,
        type: 'notify',
        data: { message: 'An error occured while deleting a point. Please try again shortly.' },
      });
      return false;
    }

    //last object in a group can't be deleted
    if (
      object.takeoffId &&
      connectedObjects.length <= 1 &&
      (connectedObjects[0].groupType === 'pointGroup' || connectedObjects[0].groupType === 'searchResults')
    ) {
      CallbackHandler.invoke({
        name: Constants.CALLBACK.notifyActionPreventedCallBack,
        type: 'notify',
        data: { message: 'You cannot delete the last point on a count linked to estimating.' },
      });
      return false;
    }

    if (object.connectionIds && object.connectionIds.length >= 3) {
      CallbackHandler.invoke({
        name: Constants.CALLBACK.notifyActionPreventedCallBack,
        type: 'notify',
        data: {
          message:
            'Object has multiple connected objects, deleting is restricted, please use shift+del to remove the entire object.',
        },
      });
      return false;
    }

    if (connectedObjects.length <= 3 && connectedObjects[0].groupType === 'connectedLine') {
      CallbackHandler.invoke({
        name: Constants.CALLBACK.notifyActionPreventedCallBack,
        type: 'notify',
        data: { message: 'You cannot delete any more individual points, press Shift+DEL to delete the whole object.' },
      });
      return false;
    }

    return true;
  }

  //TODO refactor these to use decorations class moved to global for now
  static clearCanvasTextObjects() {
    ActiveCanvas.canvas.remove(ActiveCanvas.line1Text);
    ActiveCanvas.canvas.remove(ActiveCanvas.polygonLengthText);
    ActiveCanvas.canvas.remove(ActiveCanvas.polygonAreaText);
    ActiveCanvas.canvas.remove(ActiveCanvas.circleLengthText);
    ActiveCanvas.canvas.remove(ActiveCanvas.circleAreaText);
    ActiveCanvas.canvas.remove(ActiveCanvas.rectangleLengthText);
    ActiveCanvas.canvas.remove(ActiveCanvas.rectangleAreaText);
  }

  static isCanvasEmpty() {
    if (ActiveCanvas.canvas.getObjects().length > 0) return false;
    else return true;
  }

  static deleteLineConnections(lineId: string, connectedObjects: any) {
    for (var obj in connectedObjects) {
      if (connectedObjects.hasOwnProperty(obj)) {
        if (connectedObjects[obj].type === 'circle' && connectedObjects[obj].connectionIds) {
          connectedObjects[obj].removeConnection(lineId);
        }
      }
    }
  }

  static connectLineByOrdinal(connections: ObjectConnection[], ordinal: number, connectedObjects: any) {
    // move inc line from object to next vertex in connectedObjects

    for (var obj in connectedObjects) {
      if (connectedObjects.hasOwnProperty(obj)) {
        if (connectedObjects[obj].type === 'circle' && connectedObjects[obj].ordinal === ordinal) {
          Connection.connect(connectedObjects[obj], connections);
          connectedObjects[obj].updateConnections();
        }
      }
    }
  }

  /**
   * @return {Promise<string[]>}
   * quick fixes may have butchered this function
   */
  static cloneObjects(objects: any) {
    const promises: any[] = [];

    objects.forEach((obj: { clone: (arg0: (cloneResult: any) => void) => void }) => {
      const promise = new Promise((resolve, reject) => {
        try {
          obj.clone((cloneResult: any) => {
            resolve(cloneResult);
          });
        } catch (e) {
          reject(e);
        }
      });
      promises.push(promise);
    });

    return Promise.all(promises);
  }

  static displayAreaAndPerimeter(object: any) {
    this.clearCanvasTextObjects();
    
    if (object.groupType === AnnotationsConstants.GROUP_TYPE.circle) {
      if (Config.DRAWINGSCALE.scaleType !== 'NoScale') {
        ActiveCanvas.circleAreaText.set({
          left: object.left,
          top: object.top,
          text: Config.area + ': ' + object.area.toFixed(2) + Config.DRAWINGSCALE.drawingUoM.abbreviation,
        });
        ActiveCanvas.canvas.add(ActiveCanvas.circleAreaText);

        ActiveCanvas.circleLengthText.set({
          left: object.left,
          top: object.top + 25,
          text: Config.perimeter + ': ' + object.length.toFixed(2) + Config.DRAWINGSCALE.drawingUoM.abbreviation,
        });
        ActiveCanvas.canvas.add(ActiveCanvas.circleLengthText);
      }
    }

    if (object.groupType === AnnotationsConstants.GROUP_TYPE.rectangle) {
      if (Config.DRAWINGSCALE.scaleType !== 'NoScale') {
        ActiveCanvas.rectangleAreaText.set({
          left: object.left,
          top: object.top,
          text: Config.area + ': ' + object.area.toFixed(2) + Config.DRAWINGSCALE.drawingUoM.abbreviation,
        });
        ActiveCanvas.canvas.add(ActiveCanvas.rectangleAreaText);

        ActiveCanvas.rectangleLengthText.set({
          left: object.left,
          top: object.top + 25,
          text: Config.perimeter + ': ' + object.length.toFixed(2) + Config.DRAWINGSCALE.drawingUoM.abbreviation,
        });
        ActiveCanvas.canvas.add(ActiveCanvas.rectangleLengthText);
      }
    }
  }
}
