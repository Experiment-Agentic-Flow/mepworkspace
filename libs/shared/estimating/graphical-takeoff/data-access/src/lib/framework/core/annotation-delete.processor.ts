import { Injectable } from '@angular/core';
import {
  ActionType,
  AnnotationGroupType,
  AnnotationType,
  ObjectConnectionIds,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import {
  CANVAS_CALLBACK_NAME,
  FabricObject,
  FabricObjectWith,
  FabricPolygonCircle,
  FabricPolygonWorkspaceCircle,
  MiscFabricGroupType,
  MiscFabricType,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import groupBy from 'lodash/groupBy';
import pull from 'lodash/pull';
import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import { AnnotationReverter } from './annotation.reverter';
import CallbackInvoker from './callback-invoker';
import Connection from './connection';
import DataSerializer from './data-serializer';
import Selector from './selector';
import Utilities from './utilities';
import { ObjectUtils } from './utilities.object';

@Injectable({
  providedIn: 'root',
})
export class AnnotationDeleteProcessor {
  constructor(
    private annotationReverter: AnnotationReverter,
    private connection: Connection,
    private dataSerializer: DataSerializer,
    private utilities: Utilities
  ) {}

  deleteActiveObjects(removeGroup = false) {
    const objects = ActiveCanvas.canvas.getActiveObjects();
    if (objects.length < 1) {
      return;
    }

    const obj = objects[0];
    if (
      'groupType' in obj &&
      obj.groupType === AnnotationGroupType.note &&
      objects.length == 1 &&
      obj.isEditing === true
    ) {
      return;
    }

    const circleOfPolygon = objects.find(this.isCircleOfPolygon);
    if (circleOfPolygon) {
      objects.length = 0;
      objects.push(circleOfPolygon.polygon);
    }

    this.deleteObjects(objects, removeGroup);
  }

  deleteObject(object, removeGroup = false) {
    return this.deleteObjects([object], removeGroup);
  }

  deleteObjects(objects: any[], removeGroups = false) {
    if (
      ActiveTool.tool.name === AnnotationGroupType.areaTakeoff ||
      ActiveTool.tool.name === AnnotationGroupType.polygon ||
      ActiveTool.tool.name === AnnotationGroupType.polygonWorkspace ||
      ActiveTool.tool.name === AnnotationGroupType.lengthTakeoff ||
      ActiveTool.tool.name === AnnotationGroupType.lineHighlighter
    ) {
      return false;
    }

    // discarding objects to ungroup objects in active selection (so their coordinates are no longer relative to the group)
    ActiveCanvas.canvas.discardActiveObject();

    const objectsToDelete = new Set();
    const objectsToSave = new Set();

    const objectsByGroupId = groupBy(objects, 'groupId') as { [groupId: string]: any[] };
    const canDelete = Object.keys(objectsByGroupId).every((groupId) => {
      const group = objectsByGroupId[groupId];

      if (group[0].groupType === MiscFabricGroupType.legend) {
        CallbackInvoker.invokeToggleLegendCallBack();
        return false;
      }

      const connectedObjects = Selector.getObjectGroup(groupId);

      let removeGroup = removeGroups;
      if (!removeGroup && group[0].groupType === AnnotationGroupType.lengthTakeoff) {
        removeGroup = connectedObjects.every((x) => x.type !== AnnotationType.circle || group.includes(x));
      }

      if (group[0].groupType === AnnotationGroupType.linkedView) {
        return this.deleteLinkedView(group);
      }

      const tryDelete = (object) => {
        const deleteResult = this._deleteObject(object, connectedObjects, removeGroup);
        if (!deleteResult) {
          return false;
        }

        deleteResult.objectsToDelete.forEach((objToDelete) => {
          pull(connectedObjects, objToDelete);
          objectsToDelete.add(objToDelete);
        });
        deleteResult.objectsToSave.forEach((objToSave) => {
          objectsToSave.add(objToSave);
        });

        return deleteResult.queuedObjectsToDelete.filter((queued) => !group.includes(queued)).every(tryDelete);
      };

      return group.every(tryDelete);
    });

    if (!canDelete) {
      this.annotationReverter.revert();
      return false;
    }

    ActiveCanvas.canvas.requestRenderAll();

    if (objects[0].groupType === AnnotationGroupType.linkedView) {
      return true;
    }

    const updatedGroup = Selector.getObjectGroup(objects[0].groupId);
    let takeoffIdsToDelete = [];
    objects.forEach((object) => takeoffIdsToDelete.push(object.takeoffId));

    if (updatedGroup.length > 0) {
      this.dataSerializer.saveObjects(
        updatedGroup,
        {
          isNew: false,
          unCount: false,
          notify: true,
          context: null,
          recalcOrdinal: true,
        },
        takeoffIdsToDelete
      );
    } else {
      if (objects[0]?.takeoffId) {
        this.annotationReverter.revert();
      }
      CallbackInvoker.invokeDeleteAnnotationCallBack(objects[0]);
    }

    const isWorkspace =
      objects[0].groupType === AnnotationsConstants.GROUP_TYPE.rectangleWorkspace ||
      objects[0].groupType === AnnotationsConstants.GROUP_TYPE.polygonWorkspace;
    if (isWorkspace) {
      this.dataSerializer.updateAndSaveCollidingObjects(objects[0]);
    }

    this.annotationReverter.clearObjectsToRevert();

    return true;
  }

  private _deleteObject(object, connectedObjects: any[], removeGroup: boolean) {
    const { groupType } = object;
    if (
      groupType === AnnotationGroupType.dimension ||
      groupType === AnnotationGroupType.arrow ||
      groupType === AnnotationGroupType.areaTakeoff ||
      groupType === AnnotationGroupType.polygon
    ) {
      removeGroup = true;
    }

    Utilities.clearCanvasTextObjects();

    const objectsToDelete = [];
    const objectsToSave = [];
    const queuedObjectsToDelete = [];

    if (removeGroup === false && object.type === AnnotationType.line) {
      CallbackInvoker.invokeDeletePrevented({
        object,
        reason: 'cannotDeleteLine',
      });
      return null;
    }

    if (removeGroup === true) {
      connectedObjects.forEach((obj) => {
        this.annotationReverter.registerObjectToRevert(obj);
        objectsToDelete.push(obj);
        ObjectUtils.destroy(obj);
      });
    } else {
      if (
        (connectedObjects[0].multiPageId && connectedObjects.length <= 3) ||
        (object.multiDrawingLink && object.multiDrawingLink.linkRevisionId !== 'PENDING')
      ) {
        CallbackInvoker.invokeDeletePrevented({
          object,
          reason: 'cannotDeleteMultiDrawingLink',
        });
        return null;
      }

      if (
        object.takeoffId &&
        ((connectedObjects.length <= 1 &&
          (groupType === AnnotationGroupType.manualCountTakeoff ||
            groupType === AnnotationGroupType.autoCountTakeoff)) ||
          (connectedObjects.length <= 3 && groupType === AnnotationGroupType.lengthTakeoff))
      ) {
        CallbackInvoker.invokeDeletePrevented({
          object,
          reason: 'cannotDeleteLastLinkedPoint',
        });
        return null;
      }

      if (object.connectionIds?.length) {
        const context: DeletionContext = {
          connectedObjects,
          objectsToDelete,
          objectsToSave,
        };
        const disconnectedPoint = this.deletionResultsInDisconnectedPoint(context, object);
        if (disconnectedPoint) {
          queuedObjectsToDelete.push(disconnectedPoint);
        }

        if (
          connectedObjects.length <= 3 &&
          (groupType === AnnotationGroupType.lengthTakeoff || groupType === AnnotationGroupType.lineHighlighter)
        ) {
          CallbackInvoker.invokeDeletePrevented({
            object,
            reason: 'cannotDeleteAnyMoreIndividualPoints',
          });
          return null;
        }

        this.deleteObjectLines(context, object);
      }
    }

    this.annotationReverter.registerObjectToRevert(object);
    objectsToDelete.push(object);
    ObjectUtils.destroy(object);

    return {
      objectsToDelete,
      objectsToSave,
      queuedObjectsToDelete,
    };
  }

  /**
   * deletes the current selected link view and its partner.
   * The partner has a different groupId to its parent so
   * @param selectedObject
   */
  deleteLinkedView(selectedGroup) {
    if (selectedGroup[0].drawingId === selectedGroup[0].linkedView?.linkedViewPartnerDrawingId) {
      const partnerGroup = Selector.getObjectGroup(selectedGroup[0].linkedView.linkedViewPartnerGroupId);

      if (partnerGroup) {
        ObjectUtils.destroy(partnerGroup);
      }
    }

    ObjectUtils.destroy(selectedGroup);
    const saveObjects = [
      { annotationGroup: { id: selectedGroup[0].groupId, annotations: [] }, crudOperation: 'delete' },
      {
        annotationGroup: { id: selectedGroup[0].linkedView.linkedViewPartnerGroupId, annotations: [] },
        crudOperation: 'delete',
      },
    ];

    CallbackInvoker.invokeData(CANVAS_CALLBACK_NAME.saveAnnotationsCallBack, 'saveGroups', {
      objects: saveObjects,
      options: { actionType: ActionType.linkedViewDelete },
    });

    return true;
  }

  /**
   * @returns a point that would be disconnected (no attached counted line) if the given
   * object would be deleted; or null if it would not result in a disconnected point
   */
  private deletionResultsInDisconnectedPoint(context: DeletionContext, object): fabric.Object {
    // only circle points require this validation
    if (object.type !== AnnotationType.circle) {
      return null;
    }

    let lineGroup = { lines: [] };

    // build groups containing counted line and separated by uncounted lines
    for (let i = 0; i < context.connectedObjects.length; i++) {
      const obj = context.connectedObjects[i];

      if (obj.type === AnnotationType.line && obj.counted) {
        lineGroup.lines.push(obj);
      } else if (obj.type === AnnotationType.line && !obj.counted) {
        // one segment line detected, check if our object is an ending point
        const discPoint = this.findDisconnectedPoint(context, object, lineGroup);
        if (discPoint) {
          return discPoint;
        }

        lineGroup = { lines: [] };
      }
    }

    return this.findDisconnectedPoint(context, object, lineGroup);
  }

  private findDisconnectedPoint(context: DeletionContext, object, lineGroup) {
    if (lineGroup.lines.length !== 1) {
      return null;
    }

    const connectionIds = object.connectionIds as ObjectConnectionIds[];
    if (!connectionIds) {
      return null;
    }

    const lineId = lineGroup.lines[0].id;
    const connectionId = connectionIds.find((x) => x.lineId === lineId);
    if (!connectionId) {
      return null;
    }

    // find the other object that has the same line attached to the other end
    return context.connectedObjects.find((obj) => {
      if ('connectionIds' in obj) {
        return obj.connectionIds?.find((x) => x.lineId === lineId && x.attach !== connectionId.attach);
      }
    });
  }

  private deleteObjectLines(context: DeletionContext, object: FabricObjectWith<'connections'>) {
    const connections = object.connections as ObjectConnection[];
    if (connections.length === 1) {
      this.deleteLine(context, connections[0].line.id);
      return;
    }

    const counted = connections.every((c) => c.line.counted);

    // We'll delete one of the start lines...
    const connectionToDelete = connections.find((c) => c.attach === 'start');
    // ...and reconnect the rest...
    const connectionsToReconnect = connections.filter((c) => c != connectionToDelete);
    // ...to the other end of the deleted line.
    const objToReconnectTo = context.connectedObjects.find((o): o is FabricObjectWith<'connectionIds'> => {
      if ('connectionIds' in o) {
        return o.connectionIds?.some((c) => c.lineId === connectionToDelete.line.id && c.attach === 'end');
      }
    });
    if (!objToReconnectTo) {
      return;
    }
    this.annotationReverter.registerObjectToRevert(objToReconnectTo);

    this.deleteLine(context, connectionToDelete.line.id);

    connectionsToReconnect.forEach((connectionToReconnect) => {
      const lineToReconnect = connectionToReconnect.line;
      this.annotationReverter.registerObjectToRevert(lineToReconnect);

      this.connection.connect(objToReconnectTo, [connectionToReconnect]);

      if (lineToReconnect.counted !== counted) {
        lineToReconnect.counted = counted;
        this.utilities.setObjectSpecialStyle(lineToReconnect);
      }

      context.objectsToSave.push(objToReconnectTo);
      context.objectsToSave.push(lineToReconnect as FabricObject);
    });
  }

  private deleteLine(context: DeletionContext, lineId: string) {
    context.connectedObjects.forEach((obj) => {
      if (obj.type === AnnotationType.line && obj.id === lineId) {
        this.annotationReverter.registerObjectToRevert(obj);
        context.objectsToDelete.push(obj);
        ObjectUtils.destroy(obj);
      } else if (obj.type === AnnotationType.circle && 'connectionIds' in obj) {
        this.annotationReverter.registerObjectToRevert(obj);
        const result = Connection.disconnect(obj, lineId);
        if (result) {
          context.objectsToSave.push(obj);
        }
      }
    });
  }

  private isCircleOfPolygon(obj: FabricObject): obj is FabricPolygonCircle | FabricPolygonWorkspaceCircle {
    return (
      'groupType' in obj &&
      ((obj.groupType === MiscFabricGroupType.polygonWorkspaceCircle &&
        obj.type === MiscFabricType.polygonWorkspaceCircle) ||
        (obj.groupType === MiscFabricGroupType.polygonCircle && obj.type === MiscFabricType.polygonCircle))
    );
  }
}

interface DeletionContext<T extends FabricObject = FabricObject> {
  connectedObjects: T[];
  objectsToDelete: T[];
  objectsToSave: T[];
}
