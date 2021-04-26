import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import ActiveUser from '../+state/active-user';
import Config from '../config/config';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import Selector from '../core/selector';
import Utilities from '../core/utilities';

export default class ObjectEvents {
  static bindObjectEvents = function () {
    ActiveCanvas.canvas.on(Constants.EVENTS.newObjectAdded, onNewObjectAdded);
    ActiveCanvas.canvas.on('object:moving', onObjectMoving);
    ActiveCanvas.canvas.on('object:modified', onObjectModified);
    ActiveCanvas.canvas.on('key:down', onKeyDown);
    ActiveCanvas.canvas.on('object:added', onObjectAdded);
    ActiveCanvas.canvas.on('selection:updated', onObjectSelected);
    ActiveCanvas.canvas.on('selection:cleared', selectionCleared);
    ActiveCanvas.canvas.on('selection:created', onObjectSelected);

    function onNewObjectAdded(object: any) {
      DataSerializer.saveObject(object, { isNew: true, unCount: false, notify: true, context: null });
      ActiveCanvas.canvas.remove(ActiveCanvas.rectangleAreaText);
      ActiveCanvas.canvas.remove(ActiveCanvas.rectangleLengthText);
      ActiveCanvas.canvas.remove(ActiveCanvas.circleAreaText);
      ActiveCanvas.canvas.remove(ActiveCanvas.circleLengthText);
    }

    // object modified; fired after drag event
    function onObjectModified(event: any) {
      if (ActiveMode.mode.name === Constants.MODES.pan || ActiveMode.mode.name === 'Auto Count') {
        return;
      }

      ActiveCanvas.processEvent.added = true;
      var unCount = false;
      if (event.target.id === undefined) {
        return;
      }
      ActiveCanvas.canvas.remove(ActiveCanvas.rectangleAreaText);
      ActiveCanvas.canvas.remove(ActiveCanvas.rectangleLengthText);
      ActiveCanvas.canvas.remove(ActiveCanvas.circleAreaText);
      ActiveCanvas.canvas.remove(ActiveCanvas.circleLengthText);

      if (event.target.type === 'rect' || event.target.type === 'rectangleWorkspace') {
        event.target.resizeToScale();
        var newDimensions = Calculate.rectanglePerimeterAndArea(
          event.target.width,
          event.target.height,
          event.target.detailScaleMultiplier
        );

        event.target
          .set('rawLength', newDimensions.rawLength)
          .set('length', newDimensions.calcLength)
          .set('area', newDimensions.area);
      }

      if (event.target.type === 'circle') {
        event.target.resizeToScale();
        Calculate.circleDimensions(event.target, event.target.radius);
      }

      if (event.target.type === 'polygon') {
        event.target.resizeToScale();
        Calculate.polygonArea(event.target);
        Calculate.polygonPerimeter(event.target);
      }
      if (event.target.groupType !== 'calibrationLine') {
        if (
          event.target.groupType === 'connectedPolygon' ||
          event.target.groupType === 'connectedLine' ||
          event.target.groupType === 'dimensionLine' ||
          event.target.groupType === 'pointGroup' ||
          event.target.groupType === 'arrow'
        ) {
          DataSerializer.saveGroupByObject(event.target, {
            isNew: false,
            unCount: unCount,
            notify: true,
            context: null,
            runEnded: false,
          });
        } else {
          DataSerializer.saveObject(event.target, { isNew: false, unCount: unCount, notify: true, context: null });
        }
      }
      var objects = Selector.getObjectGroup(event.target.groupId);

      CallbackHandler.invoke({
        name: Constants.CALLBACK.objectsSelectedCallBack,
        type: 'notify',
        data: { group: objects, isExternal: false },
      });
    }

    // delete object via keypress (del)
    function onKeyDown(event: any) {
      var active = Selector.getActiveObject();
      var object = active !== null ? active[0] : null;
      var delAll = false;
      if (object) {
        switch (event.which) {
          case Constants.KEY_CODES.Delete:
            if (ActiveCanvas.notifyOnDelete) {
              CallbackHandler.invoke({
                name: Constants.CALLBACK.deleteAnnotationCallBack,
                type: 'notify',
                data: object,
              });
              break;
            }

            if (event.shiftKey) {
              delAll = true;
            }
            DataSerializer.deleteObject(object, { removeGroup: delAll, hardDelete: true });
            break;
        }
      }
    }

    //object added to canvas
    function onObjectAdded(e: any) {
      if (ActiveCanvas.processEvent.added) {
        Utilities.setObjectSelectionBehavior(e.target);

        if (e.target.apprentice !== undefined) {
          if (e.target.apprentice === true) {
            Utilities.setObjectSpecialStyle(e.target);
          }
        }

        if (e.target.counted !== undefined) {
          //these are decorative annotations, not takeoff, so they'll never be counted
          if (e.target.type !== 'stickyNote' && e.target.type !== 'path') {
            if (e.target.counted === false) {
              Utilities.setObjectSpecialStyle(e.target);
            }
          }
        }

        // first pass user annotation restrictions if user ids don't match the annotation or the user is not an admin disable all interaction
        if (e.target.userId !== undefined) {
          if (e.target.userId !== ActiveUser.user.id && ActiveUser.user.admin !== true) {
            e.target.selectable = false;
            e.target.disableUpdate = true;
          }
        }
      }
    }

    //object selected
    function onObjectSelected(e: any) {
      var selObject = e.target;
      var clickPoint;
      if (!selObject.type) {
        //nothing selected or group selection created
        return;
      }

      if (ActiveCanvas.activeSelectionGroupId && ActiveCanvas.activeSelectionGroupId !== selObject.groupId)
        Utilities.deselectObjectsByGroup(ActiveCanvas.activeSelectionGroupId);
      else if (ActiveCanvas.activeSelectionGroupId === selObject.groupId) {
        return;
      }

      var toggleCount = false;
      if (ActiveCanvas.processEvent.select) {
        if (ActiveMode.mode.name === Constants.MODES.pan || ActiveMode.mode.name === 'Auto Count') {
          return;
        }
        if (e.e !== undefined) {
          if (
            ActiveKeys.keys.active &&
            Config.keybindings['uncount'] &&
            ActiveKeys.keys.active.toUpperCase() === Config.keybindings['uncount'].toUpperCase()
          ) {
            toggleCount = true;
          }
        }

        if (selObject.type === 'text') {
          return;
        }

        if (selObject.oCoords) {
          var x = (selObject.oCoords.tl.x + selObject.oCoords.tr.x) / 2;
          var y = selObject.oCoords.tl.y;
          clickPoint = new fabric.Point(x, y);
        } else {
          clickPoint = new fabric.Point(e.e.offsetX, e.e.offsetY);
        }

        if (ActiveTool.tool.name === '') {
          if (toggleCount) {
            selObject.counted = !selObject.counted;
            Utilities.setObjectSpecialStyle(selObject);
            DataSerializer.saveGroupByObject(selObject, {
              isNew: false,
              unCount: false,
              notify: true,
              context: null,
              runEnded: false,
            });
          }
          var group = null;
          if (ActiveCanvas.groupMode === true) {
            var groupId = '';
            if (selObject.groupId === undefined) {
              if (selObject._objects && selObject._objects.length > 0) {
                groupId = selObject._objects[0].groupId;
              }
            } else {
              groupId = selObject.groupId;
            }

            group = Utilities.selectObjectsByGroup(groupId);
          }

          if (group) {
            CallbackHandler.invoke({
              name: Constants.CALLBACK.objectsSelectedCallBack,
              type: 'notify',
              data: { group: group, targetObject: selObject, isExternal: false, clickPoint: clickPoint },
            });
          } else {
            CallbackHandler.invoke({
              name: Constants.CALLBACK.objectsSelectedCallBack,
              type: 'notify',
              data: { group: [selObject], targetObject: selObject, isExternal: false, clickPoint: clickPoint },
            });
          }
        }
      }
    }

    // active multiple object selection cleared
    function selectionCleared(e: any) {
      if (ActiveCanvas.processEvent.select) {
        if (ActiveCanvas.activeSelectionGroupId) Utilities.deselectObjectsByGroup(ActiveCanvas.activeSelectionGroupId);

        CallbackHandler.invoke({ name: Constants.CALLBACK.selectionClearedCallBack, type: 'notify', data: {} });
      }
    }

    //object being moved via cursor  updates connections and decorations
    function onObjectMoving(e: any) {
      if (ActiveCanvas.processEvent.moving) {
        if (
          ActiveMode.mode.name === Constants.MODES.pan ||
          ActiveMode.mode.name === 'Auto Count' ||
          ActiveTool.tool.name !== ''
        ) {
          return;
        }
        ActiveCanvas.processEvent.added = false;

        var p = e.target;

        if (p.line1 && p.line1.decorations) p.line1.showDecorations(false);

        if (p.line2 && p.line2.decorations) p.line2.showDecorations(false);

        if (p.decorations) p.showDecorations(false);

        if (p.type === 'circle' && p.decorations) {
          p.updateDecorations();
          p.showDecorations(true);
        }

        if ((p.type === 'circle' || p.type === 'triangle' || p.type === 'amorphousVertex') && p.connections) {
          p.updateConnections();
        }

        var angle;

        if (p.type === 'circle' && p.arrow !== undefined && p.line2 !== undefined) {
          angle = Calculate.lineAngle(p.line2.x1, p.line2.y1, p.line2.x2, p.line2.y2);
          p.arrow.angle = angle + 90;
        }
      }
    }
  };
}
