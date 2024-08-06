import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationFiltersService } from '@hcworkspace/shared/estimating/annotations/feature';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationSerializer,
  SerializedAnnotationObject,
} from '@hcworkspace/shared/estimating/annotations/util';
import {
  CanvasDataSaveOptions,
  DeletePreventedCallbackData,
  SaveAnnotationGroupsCallbackData,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CANVAS_CALLBACK_NAME, CanvasCallback } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Subject, combineLatest } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

export interface NotifyHandlerOptions {
  cannotDeleteMultiDrawingLinkCallback?(): void;
  deleteLinkedAnnotationGroupCallback?(args: { takeoffId?: string; groupId: string }): void;
}

export interface QuantityEventData {
  options: CanvasDataSaveOptions;
  objects: SerializedAnnotationObject[];
  groupCount: { countedLength: number; countedCount: number };
}

export interface DataHandlerOptions {
  saveNewIsometricCallback?: (data: QuantityEventData) => void;
  saveLinkedAnnotationGroupsCallBack?: (data: AnnotationGroupSaveObject[]) => void;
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
export class CanvasCallbackHandler implements OnDestroy {
  readonly unsubscribe = new Subject<void>();
  private subJobId: string;
  private selectedEstimateId: string;
  private annotationGroups: AnnotationGroup[];

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private annotationSerializer: AnnotationSerializer,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationFiltersService: AnnotationFiltersService,
    private stateService: StateService
  ) {
    this.stateService.selectedEstimateId$.pipe(takeUntil(this.unsubscribe)).subscribe((estimateId) => {
      this.selectedEstimateId = estimateId;
    });

    combineLatest([this.annotationsFacade.annotationGroups$, this.stateService.selectedSubJob$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([annotationGroups, selectedSubJob]) => {
        this.subJobId = selectedSubJob?.id;
        this.annotationGroups = selectedSubJob
          ? annotationGroups.filter((annotationGroup) => annotationGroup.subJobId === this.subJobId)
          : annotationGroups;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  handleNotifyCallback(event: CanvasCallback, notifyHandlerOptions: NotifyHandlerOptions) {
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
      case 'deleteLinkedViews': {
        this.annotationsFacade.deleteLinkedViewAnnotations(event.data);
        break;
      }
      case 'saveGroups': {
        this.onSaveGroups(event.data, dataHandlerOptions, activeDrawingId);
        break;
      }
    }
  }

  private onSaveGroups(
    data: SaveAnnotationGroupsCallbackData,
    dataHandlerOptions: DataHandlerOptions,
    activeDrawingId: string
  ) {
    if (data.objects.length === 1 && data.objects[0].crudOperation === CrudOperation.save) {
      this.onSaveSingleGroup(data, dataHandlerOptions, activeDrawingId);
    } else {
      this.onSaveMultipleGroups(data, activeDrawingId, dataHandlerOptions);
    }
  }

  private onSaveSingleGroup(
    data: SaveAnnotationGroupsCallbackData,
    dataHandlerOptions: DataHandlerOptions,
    activeDrawingId: string
  ) {
    const command = data.objects[0].command;
    if (
      (command.options.isNew || command.options.isAddition) &&
      command.objects[1]?.groupType === AnnotationGroupType.lengthTakeoff &&
      command.objects[1]?.isIsometric
    ) {
      // handle iso separately, because it should show quantity popup
      dataHandlerOptions.saveNewIsometricCallback(command);
    } else {
      this.saveAnnotationObjects(
        command.objects,
        command.groupCount,
        command.options,
        dataHandlerOptions,
        activeDrawingId,
        command.viewport
      );
    }
  }

  private onSaveMultipleGroups(
    data: SaveAnnotationGroupsCallbackData,
    activeDrawingId: string,
    dataHandlerOptions: DataHandlerOptions
  ) {
    const annotationGroupSaveObjects = this.getAnnotationGroupSaveObjects(
      data.objects,
      data.options.actionType,
      activeDrawingId
    );

    if (annotationGroupSaveObjects.some((saveObject) => this.isLinked(saveObject.annotationGroup as AnnotationGroup))) {
      dataHandlerOptions.saveLinkedAnnotationGroupsCallBack?.(annotationGroupSaveObjects);

      const takeoffIds: string[] = annotationGroupSaveObjects
        .filter((x) => Boolean(x.annotationGroup.estimateLineItemId))
        .map((x) => x.annotationGroup.estimateLineItemId);

      this.annotationFiltersService.appendTakeoffIdsToFilter(takeoffIds);
    } else if (annotationGroupSaveObjects.length > 0) {
      this.annotationsFacade.saveAnnotationGroupsByAction(annotationGroupSaveObjects);
    }
  }

  saveAnnotationObjects(
    objects: SerializedAnnotationObject[],
    groupCount: { countedLength: number; countedCount: number },
    options: CanvasDataSaveOptions,
    dataHandlerOptions: DataHandlerOptions,
    activeDrawingId: string,
    viewport?: any
  ) {
    if (objects?.length < 1) {
      return;
    }
    const existingGroup = this.annotationGroups.find((g) => g.id === objects[0].groupId);
    const annotationGroup = this.annotationSerializer.getAnnotationObjectsAsAnnotationGroup(
      objects,
      activeDrawingId,
      this.selectedEstimateId,
      this.subJobId,
      existingGroup
    );

    if (options.isNew) {
      let maxOrder = 0;
      this.annotationsFacade.maxOrder$.pipe(take(1)).subscribe((max) => {
        maxOrder = max;
      });

      annotationGroup.order = maxOrder + 1;
    }

    if (this.isLinked(annotationGroup)) {
      if (options.runEnded && options.isNew) {
        // new linked annotation groups are not currently saved here, but handled separately by graphical takeoff component(s)

        dataHandlerOptions.endRunCallBack?.(annotationGroup);

        this.annotationFiltersService.appendTakeoffIdsToFilter([annotationGroup.estimateLineItemId]);
      } else {
        this.updateLinkedAnnotationObjects(
          annotationGroup,
          groupCount,
          options.takeoffIdsToDelete || [],
          dataHandlerOptions
        );
      }
    } else if (annotationGroup.annotations[0].groupType === AnnotationGroupType.linkedView) {
      const transform = {
        a: viewport.zoomValue,
        b: 0,
        c: 0,
        d: viewport.zoomValue,
        tx: viewport.absolutePanX,
        ty: viewport.absolutePanY,
      };
      this.annotationsFacade.updateLinkedViewAnnotation(annotationGroup, transform);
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

  private getAnnotationGroupSaveObjects(saveObjects, actionType, activeDrawingId: string): AnnotationGroupSaveObject[] {
    const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [];

    saveObjects.forEach((saveObject) => {
      const objects = saveObject.command.objects;
      if (objects?.length < 1) {
        return;
      }

      const existingGroup = this.annotationGroups.find((g) => g.id === objects[0].groupId);
      annotationGroupSaveObjects.push({
        annotationGroup: this.annotationSerializer.getAnnotationObjectsAsAnnotationGroup(
          objects,
          activeDrawingId,
          this.selectedEstimateId,
          this.subJobId,
          existingGroup
        ),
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

  private isLinked(group: AnnotationGroup) {
    return group.annotations?.some((annotation) => this.annotationObjectInfo.isLinked(annotation));
  }
}
