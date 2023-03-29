import { Injectable } from '@angular/core';
import { CANVAS_CALLBACK_NAME, CANVAS_OBJECT_GROUP_TYPE } from '@hcworkspace/shared/canvas-framework/model';
import { ActionType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectStyler,
  AnnotationQuantityProcessor,
  AnnotationsConstants,
  AnnotationSerializer,
  ObjectUtils,
} from '@hcworkspace/shared/estimating/annotations/util';
import { LegendPosition } from '@hcworkspace/shared/estimating/drawings/model';
import groupBy from 'lodash/groupBy';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import CallbackInvoker from './callback-invoker';
import Selector from './selector';
import Utilities from './utilities';
import WorkspaceUtil from './utilities.workspace';

/**
 * data persistence functions
 * packages annotation data and passes it out of MEP.Canvas via call backs to angular for contacting the api.
 */
@Injectable({
  providedIn: 'root',
})
export default class DataSerializer {
  constructor(
    private annotationObjectStyler: AnnotationObjectStyler,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationSerializer: AnnotationSerializer,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil
  ) {}

  serializeObject(objectToSerialize) {
    if (objectToSerialize.id === undefined) {
      objectToSerialize.id = ObjectUtils.generateGuid();
    }

    return this.annotationSerializer.serializeObject(objectToSerialize);
  }

  /**
   * Serializes all fabricjs objects into a format for saving in the database.
   * @param {objectsToSerialize} the object to serialize.
   * @returns {objectsToSerialze}  as a JSON object array
   * returns new objects with rawShape in json format
   */
  serializeAllObjects(objectsToSerialize: any[]) {
    let objects = [];
    objectsToSerialize.forEach((obj) => {
      const object = this.serializeObject(obj);
      objects.push(object);
    });
    return objects;
  }

  /**
   * Saves object to the database
   * @param objectToSave the object to serialize..
   * returns new object with rawShape in json format
   */
  saveObject(objectToSave, options: SaveOptions) {
    var objectsToSave = [];
    objectsToSave.push(objectToSave);
    this.saveObjects(objectsToSave, options);
  }

  //will send all objects that have changed as one transaction.
  saveAnnotationGroups(annotationGroupSaveObjects: { group: any[]; crudOperation: string }[], options: SaveOptions) {
    const defaultOptions: SaveOptions = {
      isNew: false,
      unCount: false,
      notify: false,
      context: null,
      recalcOrdinal: false,
      runEnded: false,
    };
    options = Object.assign(defaultOptions, options);

    const commandObjects = [];

    annotationGroupSaveObjects.forEach((item) => {
      const groupedObjects = groupBy(item.group, 'groupId');

      for (let key in groupedObjects) {
        if (groupedObjects.hasOwnProperty(key)) {
          const groupedAnnotations = groupedObjects[key];
          const commandData = this.getSaveAnnotationsCommandData(groupedAnnotations, item.group, options);
          // prevent null saves
          if (commandData?.objects.length > 0) {
            commandObjects.push({ command: commandData, crudOperation: item.crudOperation });
          }
        }
      }
    });

    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.saveAnnotationsCallBack,
      type: 'data',
      action: 'saveGroups',
      data: { objects: commandObjects, options: { actionType: options.actionType } },
    });
  }

  /**
   * Saves objects to the database
   * @param objectToSave the object to serialize.
   * returns new object with rawShape in json format
   */
  saveObjects(objectsToSave: any[], options: SaveOptions, takeoffIdsToDelete?: any[]) {
    if (objectsToSave.length === 1 && objectsToSave[0].groupType === AnnotationsConstants.GROUP_TYPE.legend) {
      const legendPosition: LegendPosition = {
        top: objectsToSave[0].top,
        left: objectsToSave[0].left,
        angle: objectsToSave[0].angle,
        scaleX: objectsToSave[0].scaleX,
        scaleY: objectsToSave[0].scaleY,
      };

      // save legend position
      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.saveLegendPositionCallBack,
        type: 'notify',
        data: legendPosition,
      });
      return;
    }

    const defaultOptions: SaveOptions = {
      isNew: false,
      unCount: false,
      notify: false,
      context: null,
      recalcOrdinal: false,
      runEnded: false,
    };
    options = Object.assign(defaultOptions, options);

    const groupedObjects = groupBy(objectsToSave, 'groupId');

    for (let key in groupedObjects) {
      if (groupedObjects.hasOwnProperty(key)) {
        const groupedAnnotations = groupedObjects[key];

        const commandData = this.getSaveAnnotationsCommandData(
          groupedAnnotations,
          objectsToSave,
          options,
          takeoffIdsToDelete
        );

        // prevent null saves
        if (commandData?.objects.length > 0) {
          CallbackInvoker.invoke({
            name: CANVAS_CALLBACK_NAME.saveAnnotationsCallBack,
            type: 'data',
            action: 'save',
            data: commandData,
          });
        }
      }
    }
  }

  getSaveAnnotationsCommandData(groupedAnnotations, objectsToSave, options, takeoffIdsToDelete?) {
    let objects = [];
    const groupCount = this.annotationQuantityProcessor.getQuantities(groupedAnnotations);
    let viewport = null;

    for (let obj in groupedAnnotations) {
      if (objectsToSave.hasOwnProperty(obj)) {
        //TODO rethink adding extra behavior to save functions, it could introduce unexpected results
        let hasShadow = false;
        let annotation = groupedAnnotations[obj];

        this.utilities.moveToMainCanvas(annotation);

        if (options.unCount) {
          annotation.counted = false;
          groupCount.countedCount--;
          this.utilities.setObjectSpecialStyle(annotation);
        }
        if (annotation.shadow) {
          annotation.set('shadow', null);
          hasShadow = true;
        }
        if (annotation.groupId === undefined) {
          annotation.groupId = ObjectUtils.generateGuid();
        }

        if (options.recalcOrdinal) {
          annotation.ordinal = +obj + 1;
        }

        //if object is a multidrawing link we need to update the counts to update the related drawings annotation in the api
        if (annotation.multiDrawingLink) {
          var storedDrawingCounts = annotation.multiDrawingLink.allCounts;
          for (var obj2 in storedDrawingCounts) {
            if (storedDrawingCounts.hasOwnProperty(obj2)) {
              if (
                storedDrawingCounts[obj2].revisionId === annotation.drawingId &&
                storedDrawingCounts[obj2].groupId === annotation.groupId
              ) {
                storedDrawingCounts[obj2].length = groupCount.countedLength;
                storedDrawingCounts[obj2].count = groupCount.countedCount;
                storedDrawingCounts[obj2].segment = groupCount.countedSegments;
              }
            }
          }
        }

        if (annotation.groupType === CANVAS_OBJECT_GROUP_TYPE.linkedView) {
          viewport = ActiveCanvas.backgroundCanvas.getCanvasPanZoom();
        }

        const object = this.serializeObject(annotation);

        objects.push(object);
        //  objects.push(annotation);
        //TODO remove side effects
        if (Config.renderShadows && hasShadow) {
          annotation.set('shadow', this.annotationObjectStyler.createUnlinkedShadow());
        }
      }
    }

    return {
      objects: objects,
      takeoffIdsToDelete: takeoffIdsToDelete,
      options: options,
      groupCount: groupCount,
      viewport: viewport,
    };
  }

  /**
   * Save objects of a specific group to the database
   * @param objectToSave the object to determine the group to be saved.
   * @returns new object with rawShape in json format
   */
  saveGroupByObject(objectToSave: any, options: any) {
    var objectsToSave = Selector.getObjectGroup(objectToSave.groupId);
    this.saveObjects(objectsToSave, options);
    objectsToSave.length = 0;
  }

  /**
   * Delete a group of temporary (not persisted) objects by groupId.
   */
  static deleteTemporaryObjects(groupId: any) {
    var objectsToDelete = Selector.getObjectGroup(groupId);
    for (var obj in objectsToDelete) {
      if (objectsToDelete.hasOwnProperty(obj)) {
        if (objectsToDelete[obj].crossPoints !== undefined) {
          ObjectUtils.destroy(objectsToDelete[obj].crossPoints.line1);
          ObjectUtils.destroy(objectsToDelete[obj].crossPoints.line2);
        }

        ObjectUtils.destroy(objectsToDelete[obj]);
      }
    }
  }

  updateAndSaveCollidingObjects(workspace) {
    if (!workspace) {
      return;
    }

    const collidingObjects = this.workspaceUtil.getCollidingObjects(workspace);
    if (!collidingObjects) {
      return;
    }

    const objectsToSave = this.workspaceUtil.updateWorkspaceOnObjects([...collidingObjects]);
    if (!objectsToSave || objectsToSave.size === 0) {
      return;
    }

    this.saveObjects([...objectsToSave], {
      isNew: false,
      unCount: false,
      notify: true,
      context: null,
      recalcOrdinal: true,
    });
  }
}

interface SaveOptions {
  isNew?: boolean;
  unCount?: boolean;
  notify?: boolean;
  context?: any;
  recalcOrdinal?: boolean;
  runEnded?: boolean;
  actionType?: ActionType;
}
