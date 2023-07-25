import { Injectable } from '@angular/core';
import { ActionType, ObjectConnectionIds } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import {
  CANVAS_CALLBACK_NAME,
  MiscFabricGroupType,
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
const { GROUP_TYPE } = AnnotationsConstants;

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
    if (
      (objects[0] as any).groupType === GROUP_TYPE.stickyNote &&
      objects.length == 1 &&
      (objects[0] as any).isEditing === true
    ) {
      return;
    }
    const circleOfPolygon = objects.find(this.isCircleOfPolygon);
    if (circleOfPolygon) {
      objects.length = 0;
      objects.push((circleOfPolygon as any).polygon);
    }

    this.deleteObjects(objects, removeGroup);
  }

  deleteObject(object, removeGroup = false) {
    return this.deleteObjects([object], removeGroup);
  }

  deleteObjects(objects: any[], removeGroups = false) {
    if (
      ActiveTool.tool.name === GROUP_TYPE.areaAnnotation ||
      ActiveTool.tool.name === GROUP_TYPE.connectedPolygon ||
      ActiveTool.tool.name === GROUP_TYPE.polygonWorkspace ||
      ActiveTool.tool.name === GROUP_TYPE.connectedLine ||
      ActiveTool.tool.name === GROUP_TYPE.highlighterLine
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
      if (!removeGroup && group[0].groupType === GROUP_TYPE.connectedLine) {
        removeGroup = connectedObjects.every((x) => x.type !== 'circle' || group.includes(x));
      }

      if (group[0].groupType === GROUP_TYPE.linkedView) {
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

    if (objects[0].groupType === GROUP_TYPE.linkedView) {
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
    if (
      object.groupType === GROUP_TYPE.dimensionLine ||
      object.groupType === GROUP_TYPE.arrow ||
      object.groupType === GROUP_TYPE.areaAnnotation ||
      object.groupType === GROUP_TYPE.connectedPolygon
    ) {
      removeGroup = true;
    }

    Utilities.clearCanvasTextObjects();

    const objectsToDelete = [];
    const objectsToSave = [];
    const queuedObjectsToDelete = [];

    if (removeGroup === false && object.type === 'line') {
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
          (connectedObjects[0].groupType === GROUP_TYPE.pointGroup ||
            connectedObjects[0].groupType === GROUP_TYPE.searchResults)) ||
          (connectedObjects.length <= 3 && connectedObjects[0].groupType === GROUP_TYPE.connectedLine))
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
          (connectedObjects[0].groupType === GROUP_TYPE.connectedLine ||
            connectedObjects[0].groupType === GROUP_TYPE.highlighterLine)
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
    if (object.type !== 'circle') {
      return null;
    }

    let lineGroup = { lines: [] };

    // build groups containing counted line and separated by uncounted lines
    for (let i = 0; i < context.connectedObjects.length; i++) {
      const obj = context.connectedObjects[i];

      if (obj.type === 'line' && obj.counted) {
        lineGroup.lines.push(obj);
      } else if (obj.type === 'line' && !obj.counted) {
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
    return context.connectedObjects.find((obj) =>
      (obj.connectionIds as ObjectConnectionIds[])?.find((x) => x.lineId === lineId && x.attach !== connectionId.attach)
    );
  }

  private deleteObjectLines(context: DeletionContext, object) {
    const connectionIds = object.connectionIds as ObjectConnectionIds[];
    const connection1Id = connectionIds.find((c) => c.attach === 'end');
    const connection2Id = connectionIds.find((c) => c.attach === 'start');

    const connections = object.connections as ObjectConnection[];
    const connection1 = connections.find((c) => c.attach === 'end');
    const connection2 = connections.find((c) => c.attach === 'start');

    const hasConnection1 = connection1Id?.lineId && connection1?.line?.id === connection1Id.lineId;
    const hasConnection2 = connection2Id?.lineId && connection2?.line?.id === connection2Id.lineId;

    if (hasConnection1 && hasConnection2) {
      const counted = connections.every((c) => c.line.counted);

      this.reconnectLine(context, connection1Id.lineId, connection2Id.lineId, counted);
    } else {
      if (connection1Id) {
        this.deleteLine(context, connection1Id.lineId);
      }
      if (connection2Id) {
        this.deleteLine(context, connection2Id.lineId);
      }
    }
  }

  /**
   * @param newId Id of new line
   * @param oldId Id of old line
   * @param counted Will override the new line's counted property.
   */
  private reconnectLine(context: DeletionContext, newId: string, oldId: string, counted: boolean) {
    const obj = context.connectedObjects.find(
      (o) =>
        o.type === 'circle' &&
        (o.connectionIds as ObjectConnectionIds[])?.some((c) => c.lineId === oldId && c.attach === 'end')
    );
    if (!obj) {
      return;
    }
    this.annotationReverter.registerObjectToRevert(obj);

    const line1obj = context.connectedObjects.find((o) => o.type === 'line' && o.id === newId);
    if (!line1obj) {
      return;
    }
    this.annotationReverter.registerObjectToRevert(line1obj);

    this.deleteLine(context, oldId);

    const connection1: ObjectConnection = { attach: 'end', line: line1obj };
    this.connection.connect(obj, [connection1]);

    if (line1obj.counted !== counted) {
      line1obj.counted = counted;
      this.utilities.setObjectSpecialStyle(line1obj);
    }

    context.objectsToSave.push(obj);
    context.objectsToSave.push(line1obj);
  }

  private deleteLine(context: DeletionContext, lineId: string) {
    context.connectedObjects.forEach((obj) => {
      if (obj.type === 'line' && obj.id === lineId) {
        this.annotationReverter.registerObjectToRevert(obj);
        context.objectsToDelete.push(obj);
        ObjectUtils.destroy(obj);
      } else if (obj.type === 'circle') {
        this.annotationReverter.registerObjectToRevert(obj);
        const result = Connection.disconnect(obj, lineId);
        if (result) {
          context.objectsToSave.push(obj);
        }
      }
    });
  }

  private isCircleOfPolygon(obj) {
    return (
      (obj.groupType === GROUP_TYPE.polygonWorkspaceCircle && obj.type === 'polygonWorkspaceCircle') ||
      (obj.groupType === GROUP_TYPE.polygonCircle && obj.type === 'polygonCircle')
    );
  }
}

interface DeletionContext {
  connectedObjects: any[];
  objectsToDelete: any[];
  objectsToSave: any[];
}
