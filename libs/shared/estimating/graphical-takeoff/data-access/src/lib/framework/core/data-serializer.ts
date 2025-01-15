import { Injectable } from '@angular/core';
import { ActionType, AnnotationGroupType, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationSerializer,
  SerializedAnnotationObject,
} from '@hcworkspace/shared/estimating/annotations/util';
import { LegendPosition } from '@hcworkspace/shared/estimating/drawings/model';
import {
  FabricLegend,
  FabricNoteAnnotation,
  FabricObjectWith,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { cloneDeep, groupBy } from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Config from '../config/config';
import { LegendProcessor } from '../legend/legend.processor';
import { AnnotationObjectStyler } from './annotation.object.styler';
import CallbackInvoker from './callback-invoker';
import { SaveAnnotationGroupsCallbackDataCommand } from './callback.data';
import Selector from './selector';
import Utilities from './utilities';
import { ObjectUtils } from './utilities.object';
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
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationObjectStyler: AnnotationObjectStyler,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationSerializer: AnnotationSerializer,
    private legendProcessor: LegendProcessor,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil
  ) {}

  serializeObject(objectToSerialize): SerializedAnnotationObject {
    if (objectToSerialize.id === undefined) {
      objectToSerialize.id = ObjectUtils.generateGuid();
    }

    return this.annotationSerializer.serializeObject(objectToSerialize);
  }

  /**
   * Serializes all fabricjs objects into a format for saving in the database.
   */
  serializeAllObjects(objectsToSerialize: any[]): SerializedAnnotationObject[] {
    const objects: SerializedAnnotationObject[] = [];
    objectsToSerialize.forEach((obj) => {
      const object = this.serializeObject(obj);
      objects.push(object);
    });
    return objects;
  }

  /**
   * Saves object to the database
   * @param objectToSave the object to serialize.
   */
  saveObject(objectToSave: FabricObjectWith<'groupId'>, options: CanvasDataSaveOptions) {
    this.saveAnnotationGroups([{ group: [objectToSave], crudOperation: CrudOperation.save }], options);
  }

  /**
   * Emits `CANVAS_CALLBACK_NAME.saveAnnotationsCallBack` with action `"saveGroups"` intended to save all (1 or more
   * groups) to the database in a single transaction.
   */
  saveAnnotationGroups(annotationGroupSaveData: AnnotationGroupSaveData[], options: CanvasDataSaveOptions) {
    const defaultOptions: CanvasDataSaveOptions = {
      isNew: false,
      unCount: false,
      notify: false,
      context: null,
      recalcOrdinal: false,
      runEnded: false,
    };
    options = Object.assign(defaultOptions, options);

    const commandObjects = [];

    annotationGroupSaveData.forEach((data) => {
      const groupedObjects: Record<string, FabricObjectWith<'groupId'>[]> = groupBy(data.group, 'groupId');

      Object.values(groupedObjects).forEach((groupedAnnotations) => {
        if (groupedAnnotations[0].groupType === MiscFabricGroupType.legend) {
          this.saveLegendPosition(groupedAnnotations[0]);
          return;
        }

        this.applyChangesBeforeSave(groupedAnnotations);

        const commandData = this.getSaveAnnotationsCommandData(groupedAnnotations, data.group, options);
        // prevent null saves
        if (commandData?.objects.length > 0) {
          commandObjects.push({ command: commandData, crudOperation: data.crudOperation });
        }
      });
    });

    CallbackInvoker.invokeSaveAnnotationGroupsCallback({
      objects: commandObjects,
      options: { actionType: options.actionType },
    });
  }

  private applyChangesBeforeSave(group: FabricObjectWith<'groupId'>[]) {
    if (group[0].groupType === AnnotationGroupType.note) {
      const obj = group[0] as FabricNoteAnnotation;
      obj.resizeToTextWidth();
    }
  }

  /**
   * Emits `CANVAS_CALLBACK_NAME.saveAnnotationsCallBack` with action `"saveGroups"` intended to save the group to the
   * database.
   */
  saveObjects(objectsToSave: FabricObjectWith<'groupId'>[], options: CanvasDataSaveOptions) {
    if (objectsToSave.length === 1 && objectsToSave[0].groupType === MiscFabricGroupType.legend) {
      this.saveLegendPosition(objectsToSave[0]);
      return;
    }

    this.saveAnnotationGroups([{ group: objectsToSave, crudOperation: CrudOperation.save }], options);
  }

  private saveLegendPosition(legendObj: FabricLegend) {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(legendObj);
    const legendPosition: LegendPosition = {
      top: absoluteCoords.top,
      left: absoluteCoords.left,
      angle: legendObj.angle,
      scaleX: legendObj.scaleX,
      scaleY: legendObj.scaleY,
    };
    this.legendProcessor.saveLegendPosition(legendPosition, this.sharedGraphicalTakeoffFacade.loadedDrawing());
  }

  getSaveAnnotationsCommandData(
    groupedAnnotations,
    objectsToSave,
    options: CanvasDataSaveOptions
  ): SaveAnnotationGroupsCallbackDataCommand {
    let objects: SerializedAnnotationObject[] = [];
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
          annotation.multiDrawingLink = cloneDeep(annotation.multiDrawingLink);
          annotation.multiDrawingLink.allCounts.forEach((drawingCount) => {
            if (drawingCount.revisionId === annotation.drawingId && drawingCount.groupId === annotation.groupId) {
              drawingCount.length = groupCount.countedLength;
              drawingCount.count = groupCount.countedCount;
              drawingCount.segment = groupCount.countedSegments;
            }
          });
        }

        if (annotation.groupType === AnnotationGroupType.linkedView) {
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
      objects,
      options,
      groupCount,
      viewport,
    };
  }

  /**
   * Save objects of a specific group to the database
   * @param objectToSave the object to determine the group to be saved.
   */
  saveGroupByObject(objectToSave: FabricObjectWith<'groupId'>, options: CanvasDataSaveOptions) {
    const group = Selector.getObjectGroup(objectToSave.groupId);
    this.saveAnnotationGroups([{ group, crudOperation: CrudOperation.save }], options);
  }

  /**
   * Delete a group of temporary (not persisted) objects by groupId.
   */
  static deleteTemporaryObjects(groupId: any) {
    const objectsToDelete = Selector.getObjectGroup(groupId);
    objectsToDelete.forEach((obj) => {
      ObjectUtils.destroy(obj);
    });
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

export interface AnnotationGroupSaveData {
  group: FabricObjectWith<'groupId'>[];
  crudOperation: CrudOperation;
}

export interface CanvasDataSaveOptions {
  isNew?: boolean;
  isAddition?: boolean;
  unCount?: boolean;
  notify?: boolean;
  context?: any;
  recalcOrdinal?: boolean;
  runEnded?: boolean;
  actionType?: ActionType;
  /**
   * Support for automatic fittings: individual annotations out of a group may have a different takeoff id that
   * represents a fitting (an estimate line item that itself requires deletion).
   */
  takeoffIdsToDelete?: string[];
}
