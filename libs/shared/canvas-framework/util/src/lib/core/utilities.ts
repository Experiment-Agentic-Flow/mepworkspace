import { Injectable } from '@angular/core';
import { AnnotationObjectInfo, AnnotationObjectStyler, AnnotationsConstants, StyleConstants } from '@hcworkspace/shared/annotations/util';
import { Object as FabricObject } from 'fabric/fabric-impl';
import _ from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants, { CURSORS, MODES } from '../config/constants';
import CallbackHandler from './callback-handler';
import Connection, { ObjectConnection } from './connection';
import Decoration from './decoration';
import Selector from './selector';
import Calculate from './calculate';

@Injectable({
  providedIn: 'root',
})
export default class Utilities {
  constructor(
    private annotationObjectStyler: AnnotationObjectStyler,
    private connection: Connection,
    private decoration: Decoration
  ) {}

  /**
   * Helper function to set a group of objects selection behavior
   * @param {objects} the objects to define selection behavior of.
   */
  static setObjectsSelectionBehavior(objects: FabricObject[]) {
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
    object.selectable = !Boolean(object.locked);

    if (object.specialType) {
      object.selectable = false;
    }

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
          object.groupType !== AnnotationsConstants.GROUP_TYPE.connectedLine &&
          object.groupType !== AnnotationsConstants.GROUP_TYPE.dimensionLine &&
          object.groupType !== AnnotationsConstants.GROUP_TYPE.pointGroup &&
          object.groupType !== AnnotationsConstants.GROUP_TYPE.searchResults &&
          object.groupType !== AnnotationsConstants.GROUP_TYPE.highlighterLine
        ) {
          object.hasControls = object.hasBorders = true;
          object.lockScalingX = false;
          object.lockScalingY = false;
        } else {
          object.hasControls = false;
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
        object.hasControls = object.hasBorders = Boolean(object.selectable);
        object.objectCaching = false;
        object.hasRotatingPoint = Boolean(object.selectable);
        object.lockScalingX = Boolean(object.locked);
        object.lockScalingY = Boolean(object.locked);
        object.lockMovementX = Boolean(object.locked);
        object.lockMovementY = Boolean(object.locked);
        break;
      case 'stickyNote':
        object.hasControls = object.hasBorders = true;
        break;
      case 'polygonWorkspace':
        object.hasControls = object.hasBorders = false;
        object.objectCaching = false;
        object.hasRotatingPoint = false;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.lockMovementX = Boolean(object.locked);
        object.lockMovementY = Boolean(object.locked);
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

    if (object.type === 'circle' && object.groupType === AnnotationsConstants.GROUP_TYPE.arrow) {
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
  selectObjectsByGroup(groupId: string) {
    if (!groupId) {
      return;
    }

    const group = Selector.getObjectGroup(groupId.toLowerCase());
    ActiveCanvas.activeSelectionGroupId = groupId;

    group.forEach((obj) => {
      obj.set('active', true);

      this.updateSelectedObjectDecorations(obj);

      obj.set('shadow', this.annotationObjectStyler.createSelectShadow());
    });
    return group;
  }

  private updateSelectedObjectDecorations(obj) {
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
          this.decoration.attach(obj, lengthTextObj, isDimensionLine);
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
  deselectObjectsByGroup(groupId: string) {
    if (groupId) {
      var group = Selector.getObjectGroup(groupId.toLowerCase());
      ActiveCanvas.activeSelectionGroupId = '';
      for (var item in group) {
        if (group.hasOwnProperty(item)) {
          if (group[item].decorations) {
            group[item].showDecorations(false);
          }
          if ((group[item].counted && group[item].takeoffId) || !Utilities.isObjectTakeoffType(group[item])) {
            group[item].set('shadow', null);
          } else if (Config.renderShadows) {
            group[item].set('shadow', this.annotationObjectStyler.createUnlinkedShadow());
          } else {
            group[item].set('shadow', null);
          }
        }
      }
      return group;
    }
  }

  selectObjectsByTakeoff(takeoffId: string) {
    var group = Selector.getObjectsByTakeoffId(takeoffId);

    for (var item in group) {
      if (group.hasOwnProperty(item)) {
        this.selectObjectsByGroup(group[0].groupId);
      }
    }
    return group;
  }

  static resetActiveTool() {
    ActiveTool.setDefaultTool();
    CallbackHandler.invokeToggleForegroundCanvasCallback(false);
    ActiveRun.inProgress = false;

    Utilities.resetCursorForActiveMode();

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
    ActiveCanvas.readOnly = false;
    var objects = ActiveCanvas.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        this.setObjectSelectionBehavior(objects[obj]);
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  clearSelection() {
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

  static resetCursorForActiveMode() {
    let cursor, hoverCursor;
    if (ActiveMode.mode.name === MODES.pan) {
      cursor = CURSORS.pan;
      hoverCursor = CURSORS.pan;
    } else if (ActiveRun.inProgress) {
      cursor = CURSORS.activeTool;
      hoverCursor = CURSORS.activeTool;
    } else {
      cursor = CURSORS.default;
      hoverCursor = CURSORS.hover;
    }
    Utilities.setCursors(cursor, hoverCursor);
  }

  static setCursors(defaultCursor: CURSORS, hoverCursor: CURSORS) {
    ActiveCanvas.canvas.defaultCursor = defaultCursor;
    ActiveCanvas.foregroundCanvas.defaultCursor = defaultCursor;
    ActiveCanvas.canvas.hoverCursor = hoverCursor;
    ActiveCanvas.foregroundCanvas.hoverCursor = hoverCursor;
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

  setObjectSpecialStyle(obj) {
    this.annotationObjectStyler.setSpecialStyle(obj, { renderShadows: Config.renderShadows });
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

  static recalculateLineFromPoint(p, annotationObjectInfo: AnnotationObjectInfo) {
    //calculate and update the length indicator (todo: further refactor into util helpers, so much redundant redundancy)
    let line1Length, line2Length, line1RawLength, line2RawLength;

    const connection1 = p.connections.find((c) => c.attach === 'end');
    const connection2 = p.connections.find((c) => c.attach === 'start');
    const line1 = connection1?.line;
    const line2 = connection2?.line;

    const abs = annotationObjectInfo.getAbsoluteCoords(p);

    if (!line1 && line2) {
        ActiveCanvas.canvas.remove(line2.lengthText);

        if (!p.isIsometric) {
            line2RawLength = Calculate.getLineLength(abs.left, abs.top, line2.x2, line2.y2);
            if (line2.detailScaleMultiplier) {
                line2Length = (line2RawLength * line2.detailScaleMultiplier);
            } else {
                line2Length = (line2RawLength * Config.SCALEMULTIPLIER);
            }

            line2Length = Math.round(line2Length * 1e2) / 1e2;
        } else {

            line2RawLength = line2.rawLength;
            line2Length = line2.length;
        }

        line2.set({
            'x1': abs.left,
            'y1': abs.top,
            'rawLength': (line2.counted ? line2RawLength : 0),
            'length': (line2.counted ? line2Length : 0)
        });

        line2.length = line2.counted ? line2Length : 0;
        line2.rawLength = (line2.counted ? line2RawLength : 0);
        line2.setCoords();

        if (p.groupType !== 'calibrationLine' && p.groupType !== 'arrow') { //things we don't need the line length displayed
            if (line2.decorations) {
                line2.updateDecorations(true);
                line2.showDecorations(true);
            }
        }
    } else if (!line2 && line1) {
        line1RawLength = Calculate.getLineLength(line1.x1, line1.y1, abs.left, abs.top);
        if (!p.isIsometric) {

            if (line1.detailScaleMultiplier) {
                line1Length = (line1RawLength * line1.detailScaleMultiplier);
            } else {
                line1Length = (line1RawLength * Config.SCALEMULTIPLIER);
            }

            line1Length = Math.round(line1Length * 1e2) / 1e2;

            line1.set({
                'x2': abs.left,
                'y2': abs.top,
                'rawLength': line1RawLength,
                'length': line1Length
            });

            line1.length = line1Length;
            line1.rawLength = line1RawLength;

        } else {
            line1.set({
                'x2': abs.left,
                'y2': abs.top
            });

            line1RawLength = line1.rawLength;
            line1Length = line1.length;
        }

        line1.set({
            'x2': abs.left,
            'y2': abs.top,
            'rawLength': line1.counted ? line1RawLength : 0,
            'length': (line1.counted ? line1Length : 0)
        });

        line1.length = line1.counted ? line1Length : 0;
        line1.rawLength = line1.counted ? line1RawLength : 0;
        line1.setCoords();

        if (p.groupType !== 'calibrationLine' && p.groupType !== 'arrow') { //things we don't need the line length displayed
            if (line1.decorations) {
                line1.updateDecorations(true);
                line1.showDecorations(true);
            }
        }
    } else if (line1 && line2) {
        if (!p.isIsometric) {
            line1RawLength = Calculate.getLineLength(line1.x1, line1.y1, abs.left, abs.top);
            if (line1.detailScaleMultiplier) {
                line1Length = (line1RawLength * line1.detailScaleMultiplier);
            } else {
                line1Length = (line1RawLength * Config.SCALEMULTIPLIER);
            }

            line1Length = Math.round(line1Length * 1e2) / 1e2;

            line2RawLength = Calculate.getLineLength(abs.left, abs.top, line2.x2, line2.y2);
            if (line2.detailScaleMultiplier) {
                line2Length = (line2RawLength * line2.detailScaleMultiplier);
            } else {
                line2Length = (line2RawLength * Config.SCALEMULTIPLIER);
            }

            line2Length = Math.round(line2Length * 1e2) / 1e2;
        } else {
            line1RawLength = line1.rawLength;
            line1Length = line1.length;
            line2RawLength = line2.rawLength;
            line2Length = line2.length;

        }
        line1.set({
            'x2': abs.left,
            'y2': abs.top,
            'rawLength': line1.counted ? line1RawLength : 0,
            'length': (line1.counted ? line1Length : 0)
        });

        line2.set({
            'x1': abs.left,
            'y1': abs.top,
            'rawLength': line2.counted ? line2RawLength : 0,
            'length': (line2.counted ? line2Length : 0)
        });

        line1.length = line1.counted ? line1Length : 0;
        line1.rawLength = line1.counted ? line1RawLength : 0;
        line1.setCoords();
        if (line1.decorations) {
            line1.updateDecorations(true);
            line1.showDecorations(true);
        }

        line2.length = line2.counted ? line2Length : 0;
        line2.rawLength = line2.counted ? line2RawLength : 0;
        line2.setCoords();
        if (line2.decorations) {
            line2.updateDecorations(true);
            line2.showDecorations(true);
        }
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

        if (addCountedLength && thisObject.counted === true) {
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

  connectLineByOrdinal(connections: ObjectConnection[], ordinal: number, connectedObjects: any) {
    // move inc line from object to next vertex in connectedObjects

    for (var obj in connectedObjects) {
      if (connectedObjects.hasOwnProperty(obj)) {
        if (connectedObjects[obj].type === 'circle' && connectedObjects[obj].ordinal === ordinal) {
          this.connection.connect(connectedObjects[obj], connections);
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
