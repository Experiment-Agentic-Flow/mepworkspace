import { Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroup, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import {
  AnnotationToDeleteInfo,
  FabricAnnotation,
  FabricObjectWith,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { cloneDeep } from 'lodash';
import { FabricAnnotationConverter } from './fabric-annotation-converter';
import Selector from './selector';
import WorkspaceUtil from './utilities.workspace';

/**
 * data persistence functions
 * packages annotation data and passes it out of MEP.Canvas via call backs to angular for contacting the api.
 */
@Injectable({
  providedIn: 'root',
})
export class AnnotationSaveProcessor {
  constructor(
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationsApi: AnnotationsApi,
    private fabricAnnotationConverter: FabricAnnotationConverter,
    private workspaceUtil: WorkspaceUtil
  ) {}

  setPendingAnnotationGroups(objects: FabricAnnotation[]) {
    if (objects.length > 0) {
      const pendingGroups = this.fabricAnnotationConverter.toAnnotationGroups(objects);
      this.annotationsApi.setPendingAnnotationGroups(pendingGroups);
    }
  }

  commitPendingAnnotationGroup(groupId: string) {
    const canvasGroup = Selector.getObjectGroup(groupId) as FabricAnnotation[];
    const groups = this.fabricAnnotationConverter.toAnnotationGroups(canvasGroup);
    const group = groups.find((g) => g.id === groupId);
    if (!group) {
      return;
    }
    this.annotationsApi.setPendingAnnotationGroups([group]);
    this.annotationsApi.commitPendingAnnotationGroupById(groupId);
  }

  /**
   * Save objects of a specific group to the database
   * @param objectToSave the object to determine the group to be saved.
   */
  saveGroupByObject(objectToSave: FabricObjectWith<'groupId'>, options: CanvasDataSaveOptions) {
    const group = Selector.getObjectGroup(objectToSave.groupId) as FabricAnnotation[];
    this.saveAnnotationObjects(group, options);
  }

  saveAnnotationObjects(objectsToSave: FabricAnnotation[], options: CanvasDataSaveOptions) {
    const groups = this.fabricAnnotationConverter.toAnnotationGroups(objectsToSave);
    this.saveAnnotationGroups(groups, options);
  }

  private saveAnnotationGroups(annotationGroups: AnnotationGroup[], options: CanvasDataSaveOptions) {
    this.persistAnnotationGroups(annotationGroups, [], options);
  }

  persistAnnotationObjects(
    objectsToSave: FabricAnnotation[],
    groupIdsToDelete: string[],
    options: CanvasDataSaveOptions
  ) {
    const groups = this.fabricAnnotationConverter.toAnnotationGroups(objectsToSave);
    this.persistAnnotationGroups(groups, groupIdsToDelete, options);
  }

  private persistAnnotationGroups(
    groupsToSave: AnnotationGroup[],
    groupIdsToDelete: string[],
    options: CanvasDataSaveOptions
  ) {
    const defaultOptions: CanvasDataSaveOptions = {
      actionType: options.actionType,
    };
    options = Object.assign(defaultOptions, options);

    this.applyChangesBeforeSave(groupsToSave);

    this.annotationsApi.handleGroupPersistence({
      groupsToSave,
      groupIdsToDelete,
      annotationsToDeleteInfo: options.annotationsToDeleteInfo,
      actionType: options.actionType,
    });
  }

  private applyChangesBeforeSave(annotationGroups: AnnotationGroup[]) {
    annotationGroups.forEach((group) => {
      const groupCount = this.annotationQuantityProcessor.getIndividualGroupQuantities(group);

      group.annotations.forEach((annotation) => {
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
      });

      const otherGroups = annotationGroups.filter((g) => g.id !== group.id);

      Object.values(otherGroups).forEach((otherGroup) => {
        otherGroup.annotations.forEach((annotation) => {
          if ('multiDrawingLink' in annotation && annotation.multiDrawingLink) {
            annotation.multiDrawingLink = cloneDeep(annotation.multiDrawingLink);
            annotation.multiDrawingLink.allCounts.forEach((drawingCount) => {
              if (drawingCount.revisionId === group.drawingId && drawingCount.groupId === group.id) {
                drawingCount.length = groupCount.countedLength;
                drawingCount.count = groupCount.countedCount;
                drawingCount.segment = groupCount.countedSegments;
              }
            });
          }
        });
      });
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

    const fabricObjectsToSave: FabricAnnotation[] = [];

    for (const obj of objectsToSave) {
      for (const groupObj of Selector.getObjectGroup(obj.groupId) as FabricAnnotation[]) {
        if (!fabricObjectsToSave.includes(groupObj)) {
          fabricObjectsToSave.push(groupObj);
        }
      }
    }

    this.saveAnnotationObjects(fabricObjectsToSave, {
      actionType,
    });
  }
}

export interface AnnotationGroupSaveData {
  group: FabricObjectWith<'groupId'>[];
  crudOperation: CrudOperation;
}

interface CanvasDataSaveOptions {
  actionType: ActionType;
  annotationsToDeleteInfo?: AnnotationToDeleteInfo[];
}
