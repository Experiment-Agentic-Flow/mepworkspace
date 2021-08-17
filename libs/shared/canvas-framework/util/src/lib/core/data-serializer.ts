import _ from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants from '../config/constants';
import CallbackHandler from './callback-handler';
import Selector from './selector';
import Utilities from './utilities';
import { ObjectUtils } from '@hcworkspace/shared/annotations/util';

/**
 * data persistence functions
 * packages annotation data and passes it out of MEP.Canvas via call backs to angular for contacting the api.
 * TODO: delete needs revisting, it's fugly
 */
export default class DataSerializer {
  //TODO: move save and delete in a different class, and only do serialization here

  static serializeObject(objectToSerialize: any) {
    if (objectToSerialize.id === undefined) {
      objectToSerialize.id = ObjectUtils.generateGuid();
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
      rawShape: JSON.stringify(objectToSerialize),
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
      // connectionIds: objectToSerialize.connectionIds
    };
  }
  /**
   * Serializes all fabricjs objects into a format for saving in the database.
   * @param {objectsToSerialize} the object to serialize.
   * @returns {objectsToSerialze}  as a JSON object array
   * returns new objects with rawShape in json format
   */
  static serializeAllObjects(objectsToSerialize: any) {
    let objects = [];
    for (var obj in objectsToSerialize) {
      var object = DataSerializer.serializeObject(objectsToSerialize[obj]);
      objects.push(object);
    }
    return objects;
  }
  /**
   * Saves object to the database
   * @param {objectToSave} the object to serialize.
   * @param {options} isNew, unCount, notify, context, recalcOrdinal, runEnded.
   * returns new object with rawShape in json format
   */
  //options: isNew, unCount, notify, context, recalcOrdinal, runEnded
  static saveObject(objectToSave: any, options: SaveOptions) {
    var objectsToSave = [];
    objectsToSave.push(objectToSave);
    DataSerializer.saveObjects(objectsToSave, options);
  }

  /**
   * Saves objects to the database
   * @param objectToSave the object to serialize.
   * @param options isNew, unCount, notify, context, recalcOrdinal, runEnded.
   * returns new object with rawShape in json format
   */
  static saveObjects(objectsToSave: any[], options: SaveOptions) {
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

            //move annotation to background canvas on save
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

            const object = DataSerializer.serializeObject(annotation);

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

  private static moveToBackgroundCanvas(obj) {
    this.moveToCanvas(obj, ActiveCanvas.canvas);
  }

  private static moveToCanvas(obj, targetCanvas) {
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
   * @param {objectToSave} the object to determine the group to be saved.
   * @param {options} isNew, unCount, notify, context, recalcOrdinal, runEnded.
   * returns new object with rawShape in json format
   */
  static saveGroupByObject(objectToSave: any, options: any) {
    var objectsToSave = Selector.getObjectGroup(objectToSave.groupId);
    DataSerializer.saveObjects(objectsToSave, options);
    objectsToSave.length = 0;
  }

  /**
   * Delete a group of temporary (not persisted) objects by groupId.
   * @param {groupId} group id.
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

  /**
   * Deletes an object and optional object group.
   * @param {object} object to delete.
   * @param {options} object with parameters removeGroup bool to indicate removing entire object group. hardDelete: bool passed to callback to flag object for full delete in db
   */
  static deleteObject(object: any, options: any) {
    //helper functions for deleteObject
    function deleteObjectLines(object: any) {
      var objectGroup = Selector.getObjectGroup(object.groupId);
      if (object.connectionIds.length === 1) {
        ObjectUtils.destroy(object.connections[0].line);
        Utilities.deleteLineConnections(object.connectionIds[0].lineId, objectGroup);
      }

      if (object.connectionIds.length === 2) {
        //delete and reconnect
        //remove line connection from object to next vertex (ordinal +1)
        const exitLineIdx = object.connectionIds.findIndex((x: { attach: string }) => x.attach === 'start');
        const exitLineId = object.connectionIds[exitLineIdx].lineId;
        const exitLineConnectIdx = object.connections.findIndex((x: { line: { id: any } }) => x.line.id === exitLineId);
        ObjectUtils.destroy(object.connections[exitLineConnectIdx].line);
        Utilities.deleteLineConnections(object.connectionIds[exitLineIdx].lineId, objectGroup);
        Utilities.connectLineByOrdinal([object.connections[0]], object.ordinal + 2, objectGroup);
      }
    }

    //if tools are active get out
    if (ActiveTool.tool.name === 'connectedPolygon' || ActiveTool.tool.name === 'connectedLine') {
      return false;
    }

    // Disabled per HON-1729
    //TODO re-enable when we have clearer requirements
    // if (object.userId !== self.activeUser.id && self.activeUser.admin !== true) {
    //   CallbackHandler.invoke({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "User Account does not have permissions to delete another users takeoff." } });
    //   return false;
    // }

    Utilities.clearCanvasTextObjects();
    var removeGroup;
    if (object.groupType === 'dimensionLine' || object.groupType === 'arrow' || object.groupType === 'connectedPolygon')
      removeGroup = true;

    var objectsToDelete = [];
    var objectsToSave = [];

    if (options.removeGroup === false && object.type === 'line') {
      return false;
    }

    if (object.linkedView) {
      var linkedAnnotation = Selector.getAnnotationById(object.linkedView.targetAnnotationId);

      if (linkedAnnotation && linkedAnnotation.id) {
        //If linked annotation is on this drawing, delete it normally. if not, delete manually via API
        objectsToDelete.push(linkedAnnotation);
        ObjectUtils.destroy(linkedAnnotation);
      } else {
        //TODO replace with call back
        // self.deleteRemoteAnnotationById(object.linkedView.revisionId, object.linkedView.targetAnnotationId);
      }
    }

    if (options.removeGroup === true) {
      objectsToDelete = Selector.getObjectGroup(object.groupId);
      for (var obj in objectsToDelete) {
        if (objectsToDelete.hasOwnProperty(obj)) {
          ObjectUtils.destroy(objectsToDelete[obj]);
        }
      }
    } else {
      if (Utilities.canObjectBeDeleted(object)) {
        // handle connections
        if (object.line1Id || object.line2Id || (object.connectionIds && object.connectionIds.length > 0)) {
          if (!Utilities.isDisconnectedGroupValid(object)) {
            CallbackHandler.invoke({
              name: Constants.CALLBACK.notifyActionPreventedCallBack,
              type: 'notify',
              data: {
                message: 'You cannot delete a disconnected segment, press Shift+DEL to delete the whole object.',
              },
            });
            return false;
          }
          deleteObjectLines(object);
        }
      } else {
        return false;
      }
    }

    var objectGroupId = object.groupId;

    objectsToDelete.push(object);
    ObjectUtils.destroy(object);

    ActiveCanvas.canvas.requestRenderAll();
    CallbackHandler.invoke({ name: Constants.CALLBACK.startLoadScreenCallBack, type: 'notify', data: {} });

    if (!options.removeGroup) {
      objectsToSave = Selector.getObjectGroup(objectGroupId);
    }

    if (objectsToSave.length > 0) {
      Utilities.selectObjectsByGroup(object.groupId);
      var updatedGroup = Selector.getObjectGroup(object.groupId);
      CallbackHandler.invoke({
        name: Constants.CALLBACK.objectsSelectedCallBack,
        type: 'notify',
        data: { group: updatedGroup, isExternal: false },
      });
      DataSerializer.saveObjects(updatedGroup, {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        recalcOrdinal: true,
      });
    } else {
      CallbackHandler.invoke({
        name: Constants.CALLBACK.deleteAnnotationCallBack,
        type: 'data',
        action: 'delete',
        data: {
          objects: objectsToDelete,
          isCanvasEmpty: Utilities.isCanvasEmpty(),
          deletedAll: true,
          hardDelete: options.hardDelete,
        },
      });
      CallbackHandler.invoke({ name: Constants.CALLBACK.completeLoadScreenCallBack, type: 'notify', data: {} });
    }

    return true;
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
