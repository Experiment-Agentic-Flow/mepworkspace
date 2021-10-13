import _ from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import Constants from '../config/constants';
import CallbackHandler from './callback-handler';
import Selector from './selector';
import Utilities from './utilities';
import { AnnotationObjectInfo, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { Injectable } from '@angular/core';

/**
 * data persistence functions
 * packages annotation data and passes it out of MEP.Canvas via call backs to angular for contacting the api.
 */
@Injectable({
  providedIn: 'root',
})
export default class DataSerializer {
  constructor(private annotationObjectInfo: AnnotationObjectInfo) {}

  serializeObject(objectToSerialize: any) {
    if (objectToSerialize.id === undefined) {
      objectToSerialize.id = ObjectUtils.generateGuid();
    }

    let rawShape = JSON.stringify(objectToSerialize);
    {
      const shape = JSON.parse(rawShape);

      const coords = this.annotationObjectInfo.getAbsoluteCoords(objectToSerialize);
      shape.left = coords.left;
      shape.top = coords.top;

      rawShape = JSON.stringify(objectToSerialize);
    }

    return {
      id: objectToSerialize.id,
      userId: objectToSerialize.userId,
      jobId: objectToSerialize.jobId,
      jobName: objectToSerialize.jobName,
      userName: objectToSerialize.userName,
      groupId: objectToSerialize.groupId,
      groupType: objectToSerialize.groupType,
      takeoffId: objectToSerialize.takeoffId,
      takeoffItem: objectToSerialize.takeoffItem,
      workspaceId: objectToSerialize.workspaceId,
      label: objectToSerialize.label,
      locked: objectToSerialize.locked,
      ordinal: objectToSerialize.ordinal,
      rawShape,
      type: objectToSerialize.type,
      apprentice: objectToSerialize.apprentice,
      counted: objectToSerialize.counted,
      elevation: objectToSerialize.elevation,
      adder: objectToSerialize.adder,
      isoLength: objectToSerialize.isoLength,
      length: objectToSerialize.length,
      rawLength: objectToSerialize.rawLength,
      detailScale: objectToSerialize.detailScale,
      area: objectToSerialize.area,
      isIsometric: objectToSerialize.isIsometric,
      hidden: objectToSerialize.hidden,
      baseStroke: objectToSerialize.baseStroke,
      baseVertexStroke: objectToSerialize.baseVertexStroke,
      baseFill: objectToSerialize.baseFill,
      baseStrokeDashArray: objectToSerialize.baseStrokeDashArray,
      styleId: objectToSerialize.styleId,
      layer: objectToSerialize.layer,
      layerId: objectToSerialize.layerId,
      industry: objectToSerialize.industry,
      multiDrawingLink: objectToSerialize.multiDrawingLink,
      linkedView: objectToSerialize.linkedView,
      searchId: objectToSerialize.searchId,
    };
  }
  /**
   * Serializes all fabricjs objects into a format for saving in the database.
   * @param {objectsToSerialize} the object to serialize.
   * @returns {objectsToSerialze}  as a JSON object array
   * returns new objects with rawShape in json format
   */
  serializeAllObjects(objectsToSerialize: any) {
    let objects = [];
    for (var obj in objectsToSerialize) {
      const object = this.serializeObject(objectsToSerialize[obj]);
      objects.push(object);
    }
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

  /**
   * Saves objects to the database
   * @param objectToSave the object to serialize.
   * returns new object with rawShape in json format
   */
  saveObjects(objectsToSave: any[], options: SaveOptions) {
    const defaultOptions: SaveOptions = {
      isNew: false,
      unCount: false,
      notify: false,
      context: null,
      recalcOrdinal: false,
      runEnded: false,
    };
    options = Object.assign(defaultOptions, options);

    const groupedObjects = _.groupBy(objectsToSave, 'groupId');

    for (let key in groupedObjects) {
      if (groupedObjects.hasOwnProperty(key)) {
        const groupedAnnotations = groupedObjects[key];

        let objects = [];
        let groupCount = Utilities.getObjectGroupCounts(groupedAnnotations);
        for (let obj in groupedAnnotations) {
          if (objectsToSave.hasOwnProperty(obj)) {
            //TODO rethink adding extra behavior to save functions, it could introduce unexpected results
            let hasShadow = false;
            let annotation = groupedAnnotations[obj];

            this.moveToBackgroundCanvas(annotation);

            if (options.unCount) {
              annotation.counted = false;
              groupCount.countedCount--;
              Utilities.setObjectSpecialStyle(annotation);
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
              annotation.multiDrawingLink.thisLength = groupCount.countedLength;
              annotation.multiDrawingLink.thisCount = groupCount.countedCount;
              var storedDrawingCounts = annotation.multiDrawingLink.allCounts;
              for (var obj2 in storedDrawingCounts) {
                if (storedDrawingCounts.hasOwnProperty(obj2)) {
                  if (storedDrawingCounts[obj2].revisionId === annotation.drawingId) {
                    storedDrawingCounts[obj2].length = groupCount.countedLength;
                    storedDrawingCounts[obj2].count = groupCount.countedCount;
                    storedDrawingCounts[obj2].segment = groupCount.countedSegments;
                  }
                }
              }
            }

            const object = this.serializeObject(annotation);

            objects.push(object);
            //  objects.push(annotation);
            //TODO remove side effects
            if (Config.renderShadows && hasShadow)
              annotation.set('shadow', new fabric.Shadow(Utilities.drawShadow(Config.UNLINKED_SHADOW)));
          }
        }
        // prevent null saves
        if (objects.length > 0) {
          CallbackHandler.invoke({
            name: Constants.CALLBACK.saveAnnotationsCallBack,
            type: 'data',
            action: 'save',
            data: { objects: objects, options: options, groupCount: groupCount },
          });
        }
      }
    }
  }

  private moveToBackgroundCanvas(obj) {
    this.moveToCanvas(obj, ActiveCanvas.canvas);
  }

  private moveToCanvas(obj, targetCanvas) {
    if (!obj.canvas || obj.canvas === targetCanvas) {
      // no moving required
      return;
    }

    obj.canvas.remove(obj);
    targetCanvas.add(obj);

    if (Array.isArray(obj.decorations)) {
      obj.decorations.forEach((obj) => this.moveToCanvas(obj, targetCanvas));
    }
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
}

interface SaveOptions {
  isNew?: boolean;
  unCount?: boolean;
  notify?: boolean;
  context?: any;
  recalcOrdinal?: boolean;
  runEnded?: boolean;
}
