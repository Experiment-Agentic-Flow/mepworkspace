import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
import { AnnotationCanvas } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import Selector from '../core/selector';
import Utilities from '../core/utilities';

export default class CursorEvents {
  private static lastCanvasMouseEvent: MouseEvent;

  // TODO: move to CursorEventsProcessor
  static buildContextInfo(event: MouseEvent) {
    if (
      ActiveMode.mode.name === Constants.MODES.pan ||
      ActiveMode.mode.name === 'Auto Count' ||
      ActiveMode.mode.name?.toLowerCase() === 'reviewondrawing'
    ) {
      return;
    }

    const canvas = ActiveCanvas.canvas;

    const runLength = ActiveRun.run.length;
    const activeRun = runLength > 0 || ActiveRun.inProgress;

    const objects = [];
    const group = [];
    let selObjectId: string = null;

    const htmlClickPoint = new fabric.Point(event.offsetX, event.offsetY);

    if (!activeRun) {
      const object = this.findSelectionObj(htmlClickPoint, canvas);
      if (object) {
        if (!this.objectAllowsContextMenu(object)) {
          return;
        }

        selObjectId = object.id;

        objects.push(...this.getObjectWithActiveSelection(object));
        group.push(...Selector.getObjectGroup(object.groupId));
      }
    }

    setTimeout(() => {
      // launching context menu via right click, so cancel pan toggle that may be also be initiated via right click
      ActiveCanvas.canvas.fire('pan:cancelled');
    });

    return {
      htmlClickPoint,
      objects,
      group,
      selObjectId,
      activeRun,
      runLength,
      canvasClickPoint: canvas.getPointer(event),
      runType: ActiveTool.tool.name,
      isDetached: ActiveCanvas.detached,
    };
  }

  static bindCursorEvents() {
    fabric.util.addListener(document.getElementsByClassName('upper-canvas')[0] as HTMLElement, 'contextmenu', (e) => {
      e.preventDefault();
    });

    //left click of object in review on drawing search results
    ActiveCanvas.canvas.on('mouse:down', function (event: any) {
      CursorEvents.registerMostRecentMouseEvent(event);

      if (ActiveMode.mode.name?.toLowerCase() === 'select' && event.e.which === 2) {
        ActiveCanvas.canvas.selection = false;
      }

      if (ActiveMode.mode.name?.toLowerCase() === 'reviewondrawing' && event.e.which === 1) {
        var color;
        if (event.target && event.target.fill === 'rgba(255,255,0,0.4)') {
          return;
        } else if (event.target.selected === true) {
          color = 'rgba(255,0,0,0.4)'; //red
          event.target.selected = false;
        } else {
          color = 'rgba(0,255,0,0.4)'; //green
          event.target.selected = true;
        }

        CallbackHandler.invoke({
          name: Constants.CALLBACK.updateAnnotationReviewCallback,
          type: 'notify',
          data: { target: event.target, color: color },
        });
      }
    });

    //clears context or active selection on mouse up
    ActiveCanvas.canvas.on('mouse:up', function (event: any) {
      CursorEvents.registerMostRecentMouseEvent(event);

      if (ActiveCanvas.tempObjects.length > 0) {
        for (var obj in ActiveCanvas.tempObjects) {
          if (ActiveCanvas.tempObjects.hasOwnProperty(obj)) {
            ActiveCanvas.canvas.remove(ActiveCanvas.tempObjects[obj]);
          }
        }
        ActiveCanvas.tempObjects.length = 0;

        CallbackHandler.invoke({ name: Constants.CALLBACK.selectionClearedCallBack, type: 'notify', data: {} });
      }
    });

    //mouse over handler for displaying specific info of object, e.g. tooltips for the canvas
    ActiveCanvas.canvas.on('mouse:over', function (e: any) {
      CursorEvents.registerMostRecentMouseEvent(e);

      if (!ActiveRun.inProgress) {
        var tooltipInfo = {};

        if (e.target !== null && e.target.selectable) {
          ActiveCanvas.mouseTarget = true;
        } else {
          ActiveCanvas.mouseTarget = false;
        }

        if (e.target !== null && e.target.selectable && e.target.supportHover) {
          var coords = new fabric.Point(e.offsetX, e.offsetY);
          tooltipInfo = {
            object: e.target,
            coords: coords,
            display: true,
          };
        }

        CallbackHandler.invoke({
          name: Constants.CALLBACK.displayTooltipCallBack,
          type: 'notify',
          data: { tooltipInfo: tooltipInfo },
        });
      }
    });

    ActiveCanvas.canvas.on('mouse:move', function (e) {
      CursorEvents.registerMostRecentMouseEvent(e);
    });

    //clear tooltips
    ActiveCanvas.canvas.on('mouse:out', function (e) {
      CursorEvents.lastCanvasMouseEvent = null;
      ActiveCanvas.mouseTarget = false;
    });
  }

  /**
   * get the last coords of mouse over canvas
   * otherwise get the coords of visual canvas center
   * @returns {{x: number, y: number}}
   **/
  static getLastCanvasPointer(): { x: number; y: number } {
    if (this.lastCanvasMouseEvent) {
      return ActiveCanvas.canvas.getPointer(this.lastCanvasMouseEvent);
    } else {
      return ActiveCanvas.canvas.getVpCenter();
    }
  }

  private static registerMostRecentMouseEvent(e: any) {
    this.lastCanvasMouseEvent = e.e;
  }

  private static findSelectionObj(clickPoint: fabric.Point, canvas: AnnotationCanvas) {
    const objectsFound = [];
    let object: any = {};

    canvas.forEachObject((obj: any) => {
      if (canvas.searchPossibleTarget(obj, clickPoint)) {
        const isCountedLine = !(obj.type === 'line' && !obj.counted && obj.length === 0);

        if (obj.id && isCountedLine && obj.visible && !(ActiveCanvas.readOnly || obj.lockedOnCanvas)) {
          obj.clickPoint = clickPoint;
          objectsFound.push(obj);
        }
      } else {
        object.clickPoint = clickPoint;
      }
    });

    if (objectsFound.length > 0) {
      this.sortByTypePriority(objectsFound);
      object = objectsFound[0];
    }

    return object;
  }

  private static objectAllowsContextMenu(obj) {
    if (obj.specialType === 'textDecoration') {
      return false;
    }

    if (!obj.selectable) {
      return false;
    }

    if (obj.locked && AnnotationObjectInfo.isWorkspace(obj)) {
      return false;
    }

    return true;
  }

  /**
   * @returns array including the given object and, if the given object is among actively selected objects, the other objects in the active selection.
   */
  private static getObjectWithActiveSelection(object) {
    if (!object.groupId) {
      return [];
    }

    const activeObjects = ActiveCanvas.canvas.getActiveObjects();
    if (!this.isObjectAmongObjects(object, activeObjects)) {
      if (object.canvas) {
        object.canvas.setActiveObject(object);
        object.canvas.requestRenderAll();
      }

      return [object];
    }

    const objects = [];

    activeObjects.forEach((activeObject: any) => {
      objects.push(activeObject);
    });

    return objects;
  }

  private static isObjectAmongObjects(object, objects: any[]) {
    return Array.isArray(objects) && objects.length > 1 && objects.includes(object);
  }

  private static sortByTypePriority(objects) {
    const typesAndPriorities = [
      { type: 'circle', priority: 10 },
      { type: 'amorphousVertex', priority: 15 },
      { type: 'line', priority: 20 },
      { type: 'rect', priority: 30 },
      { type: 'area', priority: 39 },
      { type: 'polygon', priority: 40 },
      { type: 'stickyNote', priority: 50 },
      { type: 'rectangleWorkspace', priority: 60 },
      { type: 'polygonWorkspace', priority: 70 },
    ];

    objects.sort((x, y) => {
      const xRule = typesAndPriorities.find((rule) => rule.type === x.type);
      if (!xRule) {
        return 1;
      }

      const yRule = typesAndPriorities.find((rule) => rule.type === y.type);
      if (!yRule) {
        return -1;
      }

      if (xRule.priority === yRule.priority) {
        return 0;
      }

      return xRule.priority > yRule.priority ? 1 : -1;
    });
  }
}
