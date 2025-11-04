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
  AnnotationQuantityProcessor,
  AnnotationSerializer,
  SerializedAnnotationObject,
} from '@hcworkspace/shared/estimating/annotations/util';
import {
  AnnotationToDeleteInfo,
  FabricAnnotation,
  FabricObjectWith,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { cloneDeep } from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { FabricAction } from '../models/fabric-action.enum';
import { FabricAnnotationConverter } from './fabric-annotation-converter';
import Selector from './selector';
import { ObjectUtils } from './utilities.object';
import WorkspaceUtil from './utilities.workspace';

/**
 * data persistence functions
 * packages annotation data and passes it out of MEP.Canvas via call backs to angular for contacting the api.
 */
@Injectable({
  providedIn: 'root',
})
export default class AnnotationSaveProcessor {
  constructor(
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationsApi: AnnotationsApi,
    private annotationSerializer: AnnotationSerializer,
    private fabricAnnotationConverter: FabricAnnotationConverter,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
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

  saveAnnotationObjects(objectsToSave: FabricAnnotation[], options: CanvasDataSaveOptions) {
    const groups = this.fabricAnnotationConverter.toAnnotationGroups(objectsToSave);
    this.saveAnnotationGroups(groups, options);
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
      isNew: false,
      notify: false,
      context: null,
      runEnded: false,
      actionType: options.actionType,
    };
    options = Object.assign(defaultOptions, options);

    if (
      groupsToSave.length === 1 &&
      groupsToSave[0].annotations[1]?.groupType === AnnotationGroupType.lengthTakeoff &&
      groupsToSave[0].annotations[1]?.isIsometric &&
      (options.isNew || options.isAddition)
    ) {
      this.sharedGraphicalTakeoffFacade.requestIsoInput(groupsToSave[0] as AnnotationGroup<LengthTakeoffAnnotation>);
      return;
    }

    this.applyChangesBeforeSave(groupsToSave);
    if (
      groupsToSave.length === 1 &&
      groupsToSave[0].annotations?.length === 1 &&
      groupsToSave[0].annotations[0].groupType === AnnotationGroupType.linkedView &&
      options.action === FabricAction.drag
    ) {
      const viewport = ActiveCanvas.backgroundCanvas.getCanvasPanZoom();
      const linkedViewViewport = {
        a: viewport.zoomValue,
        b: 0,
        c: 0,
        d: viewport.zoomValue,
        tx: viewport.absolutePanX,
        ty: viewport.absolutePanY,
      };

      this.annotationsApi.updateLinkedViewAnnotation(groupsToSave[0] as AnnotationGroup, linkedViewViewport);
    } else if (this.sharedGraphicalTakeoffFacade.multiPageRunInfo()) {
      this.annotationsApi.setPendingAnnotationGroups(groupsToSave);
      if (options.runEnded) {
        this.annotationsApi.commitPendingAnnotationGroupsByMultiPageId(
          this.sharedGraphicalTakeoffFacade.multiPageRunInfo().multiPageId
        );
        this.sharedGraphicalTakeoffFacade.clearMultiPageRunInfo();
      }
    } else {
      this.annotationsApi.handleGroupPersistence({
        groupsToSave,
        groupIdsToDelete,
        annotationsToDeleteInfo: options.annotationsToDeleteInfo,
        actionType: options.actionType,
      });
    }
  }

  private saveAnnotationGroups(annotationGroups: AnnotationGroup[], options: CanvasDataSaveOptions) {
    this.persistAnnotationGroups(annotationGroups, [], options);
  }

  private applyChangesBeforeSave(annotationGroups: AnnotationGroup[]) {
    annotationGroups.forEach((group) => {
      const annotations = this.annotationSerializer.ungroup(group);
      const groupCount = this.annotationQuantityProcessor.getQuantities(annotations);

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

  /**
   * Save objects of a specific group to the database
   * @param objectToSave the object to determine the group to be saved.
   */
  saveGroupByObject(objectToSave: FabricObjectWith<'groupId'>, options: CanvasDataSaveOptions) {
    const group = Selector.getObjectGroup(objectToSave.groupId) as FabricAnnotation[];
    this.saveAnnotationObjects(group, options);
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
      isNew: false,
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
  notify?: boolean;
  context?: any;
  runEnded?: boolean;
  actionType: ActionType;
  annotationsToDeleteInfo?: AnnotationToDeleteInfo[];
  action?: FabricAction;
}
