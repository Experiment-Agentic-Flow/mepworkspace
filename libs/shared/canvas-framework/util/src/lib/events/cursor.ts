import { fabric } from 'fabric';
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

  static bindCursorEvents() {
    // Right click context menu
    fabric.util.addListener(document.getElementsByClassName('upper-canvas')[0] as HTMLElement, 'contextmenu', function (
      event: any
    ) {
      if (
        ActiveMode.mode.name === Constants.MODES.pan ||
        ActiveMode.mode.name === 'Auto Count' ||
        ActiveMode.mode.name?.toLowerCase() === 'reviewondrawing' ||
        ActiveCanvas.locked
      ) {
        event.preventDefault();
        return;
      }

      var objectFound = false;
      var topObject = 0;
      var object = {} as any;
      var activeRun = false;
      var runLength = 0;
      var runType = ActiveTool.tool.name;
      var objects = [];
      var selObjectId = null;

      if (ActiveRun.run.length > 0 || ActiveRun.inProgress) {
        activeRun = true;
        runLength = ActiveRun.run.length;
      }

      var clickPoint = new fabric.Point(event.offsetX, event.offsetY);
      object.clickPoint = clickPoint;
      event.preventDefault();

      if (!activeRun && !Config.showStaticContextMenu) {
        return;
      }

      if (!activeRun) {
        ActiveCanvas.canvas.forEachObject(function (obj: any) {
          if (obj.containsPoint(clickPoint)) {
            objectFound = true;
            object = obj;
            object.clickPoint = clickPoint;
            var objIndex = ActiveCanvas.canvas.getObjects().indexOf(obj);
            if (objIndex > topObject) {
              topObject = objIndex;
              object = obj;
              object.clickPoint = clickPoint;
            }
          } else {
            object.clickPoint = clickPoint;
          }
        });

        if (objectFound && object.evented) {
          if (object.specialType === 'textDecoration')
            //no context menu for length indicators.
            return;

          if (!object.selectable && ActiveCanvas.detached)
            //no context menu if running in detached mode and object is linked
            return;

          if (object.locked && object.type !== 'rectangleWorkspace') return;

          if (object.groupType) runType = object.groupType;

          selObjectId = object.id;

          if (ActiveCanvas.groupMode) {
            objects = Selector.getObjectGroup(object.groupId);
            for (var item in objects) {
              if (objects.hasOwnProperty(item)) {
                objects[item].set('active', true);
              }
            }
          } else {
            object.set('active', true);
            objects.push(object);
          }
        }
      }

      //build new object for context call back that is the click point and the object group
      var contextInfo = {
        clickPoint: clickPoint,
        objects: objects,
        activeRun: activeRun,
        runType: runType,
        runLength: runLength,
        selObjectId: selObjectId,
      };
      ActiveCanvas.canvas.requestRenderAll();
      CallbackHandler.invoke({
        name: Constants.CALLBACK.openContextMenuCallBack,
        type: 'notify',
        data: { contextInfo: contextInfo },
      });
      ActiveCanvas.contextOpen = true;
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

      if (ActiveMode.mode.name?.toLowerCase() === 'select' && event.e.which === 2) {
      }

      if (ActiveCanvas.contextOpen && !event.e.ctrlKey) {
        CallbackHandler.invoke({ name: Constants.CALLBACK.closeContextMenuCallBack, type: 'notify', data: {} });
        ActiveCanvas.contextOpen = false;
        if (ActiveCanvas.activeSelectionGroupId) Utilities.deselectObjectsByGroup(ActiveCanvas.activeSelectionGroupId);

        CallbackHandler.invoke({ name: Constants.CALLBACK.selectionClearedCallBack, type: 'notify', data: {} });
      }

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
}
