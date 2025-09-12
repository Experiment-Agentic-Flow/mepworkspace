import { Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupType,
  CrudOperation,
  LengthTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationSerializer,
  SerializedAnnotationObject,
} from '@hcworkspace/shared/estimating/annotations/util';
import { LegendPosition } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import {
  FabricAnnotation,
  FabricLegend,
  FabricObjectWith,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { cloneDeep, groupBy } from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Config from '../config/config';
import { LegendProcessor } from '../legend/legend.processor';
import { FabricAction } from '../models/fabric-action.enum';
import { AnnotationObjectStyler } from './annotation.object.styler';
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
    private annotationsApi: AnnotationsApi,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationObjectStyler: AnnotationObjectStyler,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationSerializer: AnnotationSerializer,
    private estimatesApi: EstimatesApi,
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

  saveAnnotationGroups(annotationGroupSaveData: AnnotationGroupSaveData[], options: CanvasDataSaveOptions) {
    const defaultOptions: CanvasDataSaveOptions = {
      isNew: false,
      unCount: false,
      notify: false,
      context: null,
      recalcOrdinal: false,
      runEnded: false,
      actionType: options.actionType,
    };
    options = Object.assign(defaultOptions, options);

    if (
      annotationGroupSaveData.length === 1 &&
      annotationGroupSaveData[0].group[1]?.groupType === AnnotationGroupType.lengthTakeoff &&
      annotationGroupSaveData[0].group[1]?.isIsometric &&
      (options.isNew || options.isAddition)
    ) {
      const { groupsToCreate, groupsToUpdate } = this.parseAnnotationGroupSaveData(annotationGroupSaveData, options);
      this.sharedGraphicalTakeoffFacade.requestIsoInput(
        (groupsToCreate[0] || groupsToUpdate[0]) as AnnotationGroup<LengthTakeoffAnnotation>
      );
      return;
    }

    const { groupsToCreate, groupsToUpdate, groupIdsToDelete } = this.parseAnnotationGroupSaveData(
      annotationGroupSaveData,
      options
    );

    if (
      annotationGroupSaveData.length === 1 &&
      annotationGroupSaveData[0].group?.length === 1 &&
      annotationGroupSaveData[0].group[0].groupType === AnnotationGroupType.linkedView &&
      options.action === FabricAction.drag
    ) {
      // update the viewport when moving a linked view annotation
      const viewport = ActiveCanvas.backgroundCanvas.getCanvasPanZoom();
      const linkedViewViewport = {
        a: viewport.zoomValue,
        b: 0,
        c: 0,
        d: viewport.zoomValue,
        tx: viewport.absolutePanX,
        ty: viewport.absolutePanY,
      };

      this.annotationsApi.updateLinkedViewAnnotation(groupsToUpdate[0] as AnnotationGroup, linkedViewViewport);
    } else if (this.sharedGraphicalTakeoffFacade.multiPageRunInfo()) {
      const pendingGroups = groupsToCreate.length > 0 ? groupsToCreate : groupsToUpdate;
      this.annotationsApi.setPendingAnnotationGroups(pendingGroups);
      if (options.runEnded) {
        this.annotationsApi.commitPendingAnnotationGroupsByMultiPageId(
          this.sharedGraphicalTakeoffFacade.multiPageRunInfo().multiPageId
        );
        this.sharedGraphicalTakeoffFacade.clearMultiPageRunInfo();
      }
    } else {
      this.annotationsApi.handleGroupPersistence({
        groupsToCreate,
        groupsToUpdate,
        groupIdsToDelete,
        takeoffIdsToDelete: options.takeoffIdsToDelete?.filter(
          // keep fitting ids as to delete, but not the main takeoff id set on the group level if it's just being updated
          (takeoffIdToDelete) => !groupsToUpdate.find((group) => group.estimateLineItemId === takeoffIdToDelete)
        ),
        actionType: options.actionType,
      });
    }
  }

  private parseAnnotationGroupSaveData(
    annotationGroupSaveData: AnnotationGroupSaveData[],
    options: CanvasDataSaveOptions
  ) {
    const groupsToCreate: AnnotationGroup[] = [];
    const groupsToUpdate: AnnotationGroup[] = [];
    const groupIdsToDelete: string[] = [];

    annotationGroupSaveData.forEach((data) => {
      const groupedObjects: Record<string, FabricObjectWith<'groupId'>[]> = groupBy(data.group, 'groupId');

      Object.entries(groupedObjects).forEach(([groupId, groupedAnnotations]) => {
        if (groupedAnnotations[0].groupType === MiscFabricGroupType.legend) {
          this.saveLegendPosition(groupedAnnotations[0]);
          return;
        }
        const otherGroups = Object.assign({}, groupedObjects);
        delete otherGroups[groupId];
        this.applyChangesBeforeSave(groupedAnnotations);

        const commandData = this.getSaveAnnotationsCommandData(
          groupedAnnotations as FabricAnnotation[],
          otherGroups,
          data.group,
          options
        );

        if (data.crudOperation === CrudOperation.delete) {
          groupIdsToDelete.push(groupId);
        } else {
          // save
          const group = this.annotationSerializer.getAnnotationObjectsAsAnnotationGroup(
            commandData.objects,
            this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
            this.estimatesApi.selectedEstimateId(),
            this.estimatesApi.selectedSubJob()?.id
          );
          if (options.isNew) {
            groupsToCreate.push(group);
          } else {
            groupsToUpdate.push(group);
          }
        }
      });
    });

    return {
      groupsToCreate,
      groupsToUpdate,
      groupIdsToDelete,
    };
  }

  private applyChangesBeforeSave(group: FabricObjectWith<'groupId'>[]) {
    if (group[0].groupType === AnnotationGroupType.note) {
      group[0].resizeToTextWidth();
    }
  }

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
    groupedAnnotations: FabricAnnotation[],
    otherGroups: Record<string, FabricObjectWith<'groupId'>[]>,
    objectsToSave: FabricObjectWith<'groupId'>[],
    options: CanvasDataSaveOptions
  ) {
    let objects: SerializedAnnotationObject[] = [];
    const groupCount = this.annotationQuantityProcessor.getQuantities(groupedAnnotations);
    let viewport = null;
    const drawingId = groupedAnnotations[0].drawingId;
    const groupId = groupedAnnotations[0].groupId;

    for (let obj in groupedAnnotations) {
      if (objectsToSave.hasOwnProperty(obj)) {
        //TODO rethink adding extra behavior to save functions, it could introduce unexpected results
        let hasShadow = false;
        let annotation = groupedAnnotations[obj];

        this.utilities.moveToMainCanvas(annotation);

        if (
          options.unCount &&
          (annotation.groupType === AnnotationGroupType.lengthTakeoff ||
            annotation.groupType === AnnotationGroupType.manualCountTakeoff ||
            annotation.groupType === AnnotationGroupType.autoCountTakeoff)
        ) {
          annotation.counted = false;
          groupCount.countedCount--;
          this.utilities.setObjectSpecialStyle(annotation);
        }
        if (annotation.shadow) {
          (annotation as fabric.Object).set('shadow', null);
          hasShadow = true;
        }
        if (annotation.groupId === undefined) {
          annotation.groupId = ObjectUtils.generateGuid();
        }

        if (options.recalcOrdinal) {
          (annotation as FabricObjectWith<'ordinal'>).ordinal = +obj + 1;
        }

        //if object is a multidrawing link we need to update the counts to update the related drawings annotation in the api
        if ('multiDrawingLink' in annotation && annotation.multiDrawingLink) {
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
          (annotation as fabric.Object).set('shadow', this.annotationObjectStyler.createUnlinkedShadow());
        }
      }
    }

    Object.values(otherGroups).forEach((groupedAnnotations) => {
      groupedAnnotations.forEach((annotation) => {
        if ('multiDrawingLink' in annotation && annotation.multiDrawingLink) {
          annotation.multiDrawingLink = cloneDeep(annotation.multiDrawingLink);
          annotation.multiDrawingLink.allCounts.forEach((drawingCount) => {
            if (drawingCount.revisionId === drawingId && drawingCount.groupId === groupId) {
              drawingCount.length = groupCount.countedLength;
              drawingCount.count = groupCount.countedCount;
              drawingCount.segment = groupCount.countedSegments;
            }
          });
        }
      });
    });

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

  updateAndSaveCollidingObjects(workspace, actionType: ActionType) {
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
      actionType,
    });
  }
}

export interface AnnotationGroupSaveData {
  group: FabricObjectWith<'groupId'>[];
  crudOperation: CrudOperation;
}

interface CanvasDataSaveOptions {
  isNew?: boolean;
  isAddition?: boolean;
  unCount?: boolean;
  notify?: boolean;
  context?: any;
  recalcOrdinal?: boolean;
  runEnded?: boolean;
  actionType: ActionType;
  /**
   * Support for automatic fittings: individual annotations out of a group may have a different takeoff id that
   * represents a fitting (an estimate line item that itself requires deletion).
   */
  takeoffIdsToDelete?: string[];
  action?: FabricAction;
}
