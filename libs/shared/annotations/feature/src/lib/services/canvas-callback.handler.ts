import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import {
  ActionType,
  Annotation,
  AnnotationGroup,
  AnnotationGroupSaveObject,
} from '@hcworkspace/shared/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants, AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { DeletePreventedCallbackData } from '@hcworkspace/shared/canvas-framework/util';
import { takeUntil } from 'rxjs/operators';
import { AnnotationFiltersService } from './annotation-filters.service';
import { StateService } from '../application-services/state.service';
import { combineLatest, Subject } from 'rxjs';
import cloneDeep from 'lodash/cloneDeep';
import { SubJob } from '@hcworkspace/shared/estimates/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';

export interface NotifyHandlerOptions {
  cannotDeleteMultiDrawingLinkCallback?(): void;
  deleteLinkedAnnotationGroupCallback?(args: { takeoffId?: string; groupId: string }): void;
}

export interface DataHandlerOptions {
  saveNewIsometricCallback?: (data) => void;
  saveAnnotationGroupsCallBack?: (data: AnnotationGroupSaveObject[]) => void;
  updateLinkedAnnotationsCallback?: (args: {
    annotationGroup: AnnotationGroup;
    countedCount: number;
    countedLength: number;
    takeoffIdsToDelete: string[];
  }) => void;
  endRunCallBack?: (annotationGroup: AnnotationGroup) => void;
}

/**
 * Handles callbacks from canvas for both main and detached windows.
 */
@Injectable({
  providedIn: 'root',
})
export class CanvasCallbackHandler {
  readonly unsubscribe = new Subject();
  private selectedSubJob: SubJob;
  private selectedEstimateId: string;
  private annotationGroups: AnnotationGroup[];

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private annotationSerializer: AnnotationSerializer,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationFiltersService: AnnotationFiltersService,
    private estimateFacade: EstimatesFacade,
    private stateService: StateService
  ) {
    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateId) => {
      this.selectedEstimateId = estimateId;
    });

    combineLatest([this.annotationsFacade.annotationGroups$, this.estimateFacade.selectedSubJob$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([annotationGroups, selectedSubJob]) => {
        this.selectedSubJob = selectedSubJob;
        this.annotationGroups = this.selectedSubJob
          ? annotationGroups.filter((annotationGroup) => annotationGroup.subJobId === this.selectedSubJob.id)
          : annotationGroups;
      });
  }

  handleNotifyCallback(event, notifyHandlerOptions: NotifyHandlerOptions) {
    switch (event?.name) {
      case CANVAS_CALLBACK_NAME.deleteAnnotationCallBack: {
        this.deleteAnnotationGroup(event.data, notifyHandlerOptions);
        break;
      }
      case CANVAS_CALLBACK_NAME.deletePreventedCallBack: {
        const { object, reason } = event.data as DeletePreventedCallbackData;
        switch (reason) {
          case 'cannotDeleteAnyMoreIndividualPoints':
          case 'cannotDeleteLastLinkedPoint':
          case 'cannotDeleteLine': {
            this.deleteAnnotationGroup(object, notifyHandlerOptions);
            break;
          }
          case 'cannotDeleteMultiDrawingLink': {
            notifyHandlerOptions.cannotDeleteMultiDrawingLinkCallback();
            break;
          }
        }
        break;
      }
    }
  }

  handleDataCallback(event, dataHandlerOptions: DataHandlerOptions, activeDrawingId: string) { 
    if (!event.data) {
      return;
    }
    
    switch (event?.action) {
      case 'save': {
        if (
          event.data.options.isNew &&
          event.data.objects[1]?.groupType === AnnotationsConstants.GROUP_TYPE.connectedLine &&
          event.data.objects[1]?.isIsometric
        ) {
          dataHandlerOptions.saveNewIsometricCallback(event.data);
        } else {
          const { objects, groupCount, options, takeoffIdsToDelete } = event.data;
          this.saveAnnotationObjects(
            objects,
            groupCount,
            options,
            takeoffIdsToDelete,
            dataHandlerOptions,
            activeDrawingId
          );
        }
        break;
      }
      case 'saveGroups': {
        if (event.data.objects.length > 0 && event.data.options.actionType === ActionType.linkedViewDelete) {
          this.annotationsFacade.deleteLinkedViewAnnotations(event.data.objects);
          break;
        }

        const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = this.getAnnotationGroupSaveObjects(
          event.data.objects,
          event.data.options.actionType,
          activeDrawingId
        );

        if (annotationGroupSaveObjects.some((saveObject) => this.isLinked(saveObject.annotationGroup))) {
          dataHandlerOptions.saveAnnotationGroupsCallBack?.(annotationGroupSaveObjects);

          const takeoffIds: string[] = annotationGroupSaveObjects
            .filter((g) => Boolean(g.annotationGroup.estimateLineItemId))
            .map((a) => a.annotationGroup.estimateLineItemId);

          this.annotationFiltersService.appendTakeoffIdsToFilter(takeoffIds);
        } else if (annotationGroupSaveObjects.length > 0) {
          if (event.data.options.actionType === ActionType.split) {
            this.annotationsFacade.splitSaveAnnotationGroups(annotationGroupSaveObjects);
          } else if (event.data.options.actionType === ActionType.merge) {
            this.annotationsFacade.mergeSaveAnnotationGroups(annotationGroupSaveObjects);
          } else {
            this.annotationsFacade.saveAnnotationGroups(annotationGroupSaveObjects);
          }
        }
        break;
      }
    }
  }

  public saveAnnotationObjects(
    objects: (Annotation & { rawShape: string })[],
    groupCount: { countedLength: number; countedCount: number },
    options,
    takeoffIdsToDelete: string[],
    dataHandlerOptions: DataHandlerOptions,
    activeDrawingId: string
  ) {
    if (objects?.length < 1) {
      return;
    }
    const annotationGroup = this.getAnnotationObjectsAsAnnotationGroup(objects, activeDrawingId);
    if (this.isLinked(annotationGroup)) {
      if (options.runEnded && options.isNew) {
        // new linked annotation groups are not currently saved here, but handled separately by graphical takeoff component(s)

        dataHandlerOptions.endRunCallBack?.(annotationGroup);

        this.annotationFiltersService.appendTakeoffIdsToFilter([annotationGroup.estimateLineItemId]);
      } else {
        this.updateLinkedAnnotationObjects(annotationGroup, groupCount, takeoffIdsToDelete, dataHandlerOptions);
      }
    } else {
      this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
    }
  }

  private deleteAnnotationGroup(
    args: { takeoffId?: string; groupId: string },
    notifyHandlerOptions: NotifyHandlerOptions
  ) {
    if (args.takeoffId) {
      notifyHandlerOptions.deleteLinkedAnnotationGroupCallback(args);
    } else {
      this.annotationsFacade.deleteAnnotationGroupById(args.groupId);
    }
  }

  private getAnnotationGroupSaveObjects(saveObjects, actionType, activeDrawingId: string) {
    const annotationGroupSaveObjects = [];

    saveObjects.forEach((saveObject) => {
      const objects = saveObject.command.objects;
      if (objects?.length < 1) {
        return;
      }

      annotationGroupSaveObjects.push({
        annotationGroup: this.getAnnotationObjectsAsAnnotationGroup(objects, activeDrawingId),
        crudOperation: saveObject.crudOperation,
        actionType: actionType,
      });
    });

    return annotationGroupSaveObjects;
  }

  private updateLinkedAnnotationObjects(
    annotationGroup: AnnotationGroup,
    groupCount: { countedLength: number; countedCount: number },
    takeoffIdsToDelete: string[],
    dataHandlerOptions: DataHandlerOptions
  ) {
    const countedCount = groupCount.countedCount;
    const countedLength = groupCount.countedLength;

    const args = { annotationGroup, countedCount, countedLength, takeoffIdsToDelete };
    dataHandlerOptions.updateLinkedAnnotationsCallback?.(args);
  }

  private getAnnotationObjectsAsAnnotationGroup(
    objects: (Annotation & { rawShape: string })[],
    activeDrawingId: string
  ): AnnotationGroup {
    const partialGroup = this.annotationSerializer.groupObjects(objects);
    const existingGroup = this.annotationGroups.find((g) => g.id === objects[0].groupId);
    let annotationGroup: AnnotationGroup;

    if (existingGroup) {
      const groupClone = cloneDeep(existingGroup);
      annotationGroup = {
        ...groupClone,
        ...partialGroup,
      };
    } else {
      annotationGroup = {
        ...partialGroup,
        id: objects[0].groupId,
        drawingId: activeDrawingId,
        estimateId: this.selectedEstimateId,
        estimateLineItemId: objects[0].takeoffId,
        multiPageId: objects[0].multiPageId,
        subJobId: this.selectedSubJob?.id,
        totalIsoLength: partialGroup?.annotations[1]?.isIsometric
          ? JSON.parse(objects[1]?.rawShape).totalIsoLength
          : null,
      } as AnnotationGroup;
    }
    return annotationGroup;
  }

  private isLinked(group: AnnotationGroup) {
    return group.annotations?.some((annotation) => this.annotationObjectInfo.isLinked(annotation));
  }
}
