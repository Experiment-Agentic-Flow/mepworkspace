import { Injectable } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  DescriptionByTakeoffIds,
  OrderDirection,
  TakeOffIdsByDrawingId,
  UnlinkTakeoffId,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationUpdateHelper,
} from '@hcworkspace/shared/estimating/annotations/util';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import { Observable, of } from 'rxjs';
import { filter, map, switchMap, withLatestFrom } from 'rxjs/operators';
import * as AnnotationActions from './annotations.actions';
import { AnnotationsPartialState } from './annotations.reducer';
import { AnnotationsSelectors } from './annotations.selectors';

@Injectable()
export class AnnotationsFacade {
  annotationGroups = this.store.selectSignal(this.annotationsSelectors.getAnnotationGroups);
  annotationGroups$ = toObservable(this.annotationGroups);

  annotationLoadData = this.store.selectSignal(this.annotationsSelectors.getAnnotationLoadData);

  pendingAnnotationGroupsById$ = this.store.select(this.annotationsSelectors.getPendingAnnotationGroupsById);

  annotationsSaved = this.store.selectSignal(this.annotationsSelectors.getAnnotationsSaved);
  annotationsSaved$ = toObservable(this.annotationsSaved);

  annotationsDeleted$ = this.store.select(this.annotationsSelectors.getAnnotationsDeleted);

  annotationGroupsBeingSaved = this.store.selectSignal(this.annotationsSelectors.getAnnotationGroupsBeingSaved);

  drawingId$ = this.store.select(this.annotationsSelectors.getDrawingId);
  /**
   * Emits when annotation groups are saved and quantities or linked/unlinked status changed.
   */
  annotationQtyOrLinkChanged$ = this.annotationsSaved$.pipe(
    withLatestFrom(this.annotationGroups$),
    map(([saved, groups]) => {
      const changedAnnotationGroupIds = saved.annotationGroupIds.filter((savedGroupId) => {
        const replacedGroup = saved.replacedAnnotationGroups.find((group) => group.id === savedGroupId);
        if (!replacedGroup) {
          // no group was replaced, the saved group must be new
          return true;
        }

        const savedGroup = groups.find((group) => group.id == savedGroupId);
        if (!savedGroup) {
          console.error('Failed to find saved group by id among current annotation groups.');
          return false;
        }

        if (replacedGroup.estimateLineItemId !== savedGroup.estimateLineItemId) {
          // the group was (un)linked or linked to a different item
          return true;
        }

        const replacedQty = this.annotationQuantityProcessor.getGroupQuantities(replacedGroup);
        const savedQty = this.annotationQuantityProcessor.getGroupQuantities(savedGroup);
        const changed = !this.annotationQuantityProcessor.areQuantitiesEqual(replacedQty, savedQty);
        return changed;
      });
      return {
        changedAnnotationGroupIds,
      };
    }),
    filter((result) => result.changedAnnotationGroupIds.length > 0)
  );

  currentAnnotation$ = this.store.select(this.annotationsSelectors.getCurrentAnnotationGroup);
  isAnnotationGroupsUpdated$ = this.store.select(this.annotationsSelectors.getIsAnnotationGroupsUpdated);
  isAnnotationGroupDeleted$ = this.store.select(this.annotationsSelectors.getIsAnnotationGroupDeleted);
  isAnnotationGroupError$ = this.store.select(this.annotationsSelectors.getIsAnnotationGroupError);
  isAnnotationScaleUpdated$ = this.store.select(this.annotationsSelectors.getIsAnnotationScaleUpdated);

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  annotationGroupType$ = this.store.select(this.annotationsSelectors.getAnnotationGroupType);

  currentAdderOrElevationValue$ = this.store.select(this.annotationsSelectors.getCurrentAdderOrElevationValue);
  currentAdderOrElevationValue = toSignal(this.currentAdderOrElevationValue$);
  promptDeleteLinkedGroupId$ = this.store.select(this.annotationsSelectors.getPromptDeleteLinkedGroupId);

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  annotationLength$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationGroup).pipe(
    map((annotationGroup) => {
      const groupType = annotationGroup?.annotations[0].groupType;

      if (
        groupType === AnnotationGroupType.dimension ||
        groupType === AnnotationGroupType.lengthTakeoff ||
        groupType === AnnotationGroupType.pathway
      ) {
        const { countedLength } = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        return parseFloat(countedLength.toFixed(2));
      }
    })
  );

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  private annotationCount$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationGroup).pipe(
    map((annotationGroup) => {
      const groupType = annotationGroup?.annotations[0].groupType;
      if (
        this.annotationObjectInfo.isCountable(annotationGroup?.annotations[0]) ||
        groupType === AnnotationGroupType.pathway
      ) {
        const { countedCount, totalCount } = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        return {
          counted: countedCount,
          totalCount,
        };
      }
    })
  );
  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  annotationCount = toSignal(this.annotationCount$);

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  selectedGroupAdderInfo$ = this.store.select(this.annotationsSelectors.getSelectedGroupAdders).pipe(
    switchMap(
      (
        adders
      ): Observable<{
        adders: { value: number; count: number }[];
        countedLengthWithoutAdders: number;
      }> => {
        if (adders.length < 1) {
          return of(undefined);
        }

        return this.annotationLength$.pipe(
          map((countedLength) => {
            const addersTotal = adders.reduce((total, adder) => total + adder.value * adder.count, 0);
            const countedLengthWithoutAdders = countedLength - addersTotal;
            return {
              adders,
              countedLengthWithoutAdders,
            };
          })
        );
      }
    )
  );

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  private readonly selectedAnnotationSegmentsCount$ = this.store
    .select(this.annotationsSelectors.getSelectedAnnotationGroup)
    .pipe(
      map((annotationGroup) => {
        const groupType = annotationGroup?.annotations[0].groupType;

        if ([AnnotationGroupType.lengthTakeoff, AnnotationGroupType.pathway].includes(groupType)) {
          const { countedSegments, totalSegments } =
            this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
          return { countedSegments, totalCount: totalSegments };
        }
        return { countedSegments: 0, totalCount: 0 };
      })
    );
  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  readonly selectedAnnotationSegmentsCount = toSignal(this.selectedAnnotationSegmentsCount$);

  /**
   * Emits:
   * * `AnnotationGroup` if a single annotation group is selected;
   * * `undefined` if 0 or more than 1 annotation groups are selected.
   * @deprecated Use `selectedAnnotationGroups$` instead (multiple annotation groups can be selected at the same time).
   */
  selectedAnnotationGroup$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationGroup);
  selectionFromExternal$ = this.store.select(this.annotationsSelectors.getSelectionFromExternal);

  selectedAnnotationGroups$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationGroups);
  selectedAnnotationGroups = toSignal(this.selectedAnnotationGroups$);

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  selectedAnnotationStyleId$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationStyleId);
  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  selectedAnnotationLayerId$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationLayerId);
  /** @deprecated Multiple annotations can be selected at the same time. This is potentially just one of many. */
  selectedAnnotationId$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationId);
  /** @deprecated Multiple annotations can be selected at the same time. This is potentially just one of many. */
  selectedAnnotation$ = this.store.select(this.annotationsSelectors.getSelectedAnnotation);

  selectedAnnotationIds$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationIds);
  selectedAnnotationIds = toSignal(this.selectedAnnotationIds$);

  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  selectedCountAnnotations$ = this.store.select(this.annotationsSelectors.getSelectedCountAnnotations);
  selectedCountAnnotations = toSignal(this.selectedCountAnnotations$);
  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  selectedAnnotationHasAdderOrElevation = this.store.selectSignal(
    this.annotationsSelectors.getSelectedAnnotationHasAdderOrElevation
  );
  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  selectedAnnotationsAdderElevation = this.store.selectSignal(
    this.annotationsSelectors.getSelectedAnnotationsAdderElevation
  );
  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  selectedCircleAnnotations$ = this.store.select(this.annotationsSelectors.getSelectedCircleAnnotations);
  drawingCompareMatrix$ = this.store.select(this.annotationsSelectors.getDrawingCompareMatrix);
  /** @deprecated Multiple annotation groups can be selected at the same time. This is potentially just one of many. */
  selectedAnnotationSegmentDetails = this.store.selectSignal(
    this.annotationsSelectors.getSelectedAnnotationSegmentDetails
  );
  isEstimatingFilteringEnabled$ = this.store.select(this.annotationsSelectors.getIsEstimatingFilteringEnabled);
  isAutoAlignComplete$ = this.store.select(this.annotationsSelectors.getIsAutoAlignComplete);
  isDrawingAlignError$ = this.store.select(this.annotationsSelectors.getIsDrawingAlignError);
  filterTakeoffIds$ = this.store.select(this.annotationsSelectors.getFilterTakeoffIds);
  anyFilterTakeoffIds$ = this.store.select(this.annotationsSelectors.getAnyFilterTakeoffIds);
  baseFilters$ = this.store.select(this.annotationsSelectors.getBaseFilters);
  baseFilters = toSignal(this.baseFilters$);

  /**
   * All annotation groups on the current drawing and (if applicable) the current sub-job or non-takeoff annotations.
   */
  filterableAnnotationGroups$ = this.store.select(this.annotationsSelectors.getFilterableAnnotationGroups);

  /**
   * All annotation groups on the current drawing and (if applicable) the current sub-job or non-takeoff annotations.
   */
  filteredAnnotationGroups$ = this.store.select(this.annotationsSelectors.getFilteredAnnotationGroups);

  maxOrder$ = this.store.select(this.annotationsSelectors.getMaxOrder);
  minOrder$ = this.store.select(this.annotationsSelectors.getMinOrder);

  toggleAnnotationDetailsPanel$ = this.actions$.pipe(ofType(AnnotationActions.toggleAnnotationDetailsPanel));

  constructor(
    private readonly actions$: Actions,
    private readonly annotationObjectInfo: AnnotationObjectInfo,
    private readonly annotationQuantityProcessor: AnnotationQuantityProcessor,
    private readonly annotationsSelectors: AnnotationsSelectors,
    private readonly logger: Logger,
    private readonly store: Store<AnnotationsPartialState>,
    public readonly updateHelper: AnnotationUpdateHelper
  ) {}

  setCurrentAnnotationGroup(group: AnnotationGroup) {
    this.store.dispatch(AnnotationActions.setCurrentAnnotationGroup(group));
  }

  resetCurrentAnnotationGroup() {
    this.store.dispatch(AnnotationActions.resetCurrentAnnotationGroup());
  }

  updateAnnotationsGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.store.dispatch(AnnotationActions.updateAnnotationGroups(annotationGroups));
  }

  loadAnnotationsForDrawing(drawingId: string) {
    this.store.dispatch(AnnotationActions.loadDrawingAnnotations(drawingId));
  }

  deleteAnnotationGroupById(id: string) {
    this.store.dispatch(AnnotationActions.deleteAnnotationGroupById(id));
  }

  saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.store.dispatch(AnnotationActions.saveAnnotationGroups(annotationGroups));
  }

  /**
   * Sets (initializes or replaces) a pending annotation group, which is only available on the client side and not yet
   * saved to the server. Call `commitPendingAnnotationGroup` afterwards to save the pending group to the server, or
   * `discardPendingAnnotationGroup` to discard it.
   *
   * Example use case: Image annotations are created as pending groups and are only saved to the server once the source
   * Connect file is saved and we know its id (which can take multiple seconds).
   */
  setPendingAnnotationGroup(group: AnnotationGroup) {
    this.store.dispatch(AnnotationActions.setPendingAnnotationGroups([group]));
  }

  commitPendingAnnotationGroupById(groupId: string, patch: (group: AnnotationGroup) => void = () => {}) {
    this.store.dispatch(AnnotationActions.commitPendingAnnotationGroupById(groupId, patch));
  }

  commitPendingLinkedAnnotationGroups(groups: AnnotationGroup[]) {
    this.store.dispatch(AnnotationActions.commitPendingLinkedAnnotationGroups(groups));
  }

  commitPendingAnnotationGroupsByMultiPageId(multiPageId: string) {
    this.store.dispatch(AnnotationActions.commitPendingAnnotationGroupsByMultiPageId(multiPageId));
  }

  discardPendingAnnotationGroup(groupId: string) {
    this.store.dispatch(AnnotationActions.discardPendingAnnotationGroup(groupId));
  }

  discardPendingAnnotationGroupsByMultiPageId(multiPageId: string) {
    this.store.dispatch(AnnotationActions.discardPendingAnnotationGroupsByMultiPageId(multiPageId));
  }

  splitSaveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.store.dispatch(AnnotationActions.splitSaveAnnotationGroups(annotationGroups));
  }

  mergeSaveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.store.dispatch(AnnotationActions.mergeSaveAnnotationGroups(annotationGroups));
  }

  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    if (scaleMultiplierRatio && isFinite(scaleMultiplierRatio) && scaleMultiplierRatio !== 1) {
      this.store.dispatch(AnnotationActions.updateAnnotationScale(drawingId, scaleMultiplierRatio));
    }
  }

  setSelectedAnnotations(annotationIds: string[], isExternal: boolean = false) {
    this.store.dispatch(AnnotationActions.setSelectedAnnotations(annotationIds, isExternal));
  }

  clearSelectedAnnotations() {
    this.store.dispatch(AnnotationActions.clearSelectedAnnotations());
  }

  selectedAnnotationWorkspaceDetailScaleChanged(detailScale: WorkspaceDetailScale) {
    this.store.dispatch(AnnotationActions.annotationWorkspaceDetailScaleChanged(detailScale));
  }

  private commitScheduledAnnotationGroupUpdateTimeoutsByGroupId: Record<string, ReturnType<typeof setTimeout>> = {};

  /**
   * Optimistically updates the state and schedules the annotation group to be saved to the server after a fixed
   * 1 second debounce period. Calling this function multiple times for the same annotation group will reset the
   * debounce timer.
   */
  scheduleAnnotationGroupUpdate(groupId: string, update: (group: AnnotationGroup) => void) {
    const existingGroup = this.annotationGroups().find((group) => group.id === groupId);
    if (!existingGroup) {
      this.logger.error(`Failed to find annotation group by id ${groupId} for updating properties.`);
      return;
    }

    clearTimeout(this.commitScheduledAnnotationGroupUpdateTimeoutsByGroupId[groupId]);

    const updatedGroup = cloneDeep(existingGroup);
    update(updatedGroup);
    // update callback can update properties like elevation, we must re-calculate quantities after and set the updated
    // value in multiDrawingLink counts
    this.updateHelper.afterUpdateGroup_updateMultiDrawingLink(updatedGroup);

    this.setPendingAnnotationGroup(updatedGroup);

    this.commitScheduledAnnotationGroupUpdateTimeoutsByGroupId[groupId] = setTimeout(() => {
      this.commitPendingAnnotationGroupById(groupId);
    }, 1000);
  }

  /**
   * Optimistically updates the state and schedules the annotation groups to be saved to the server after a fixed
   * 1 second debounce period. Calling this function multiple times for the same annotation groups will reset the
   * debounce timer.
   */
  scheduleAnnotationGroupsUpdate(groups: AnnotationGroup[], update: (group: AnnotationGroup) => void) {
    groups.forEach((group) => {
      this.scheduleAnnotationGroupUpdate(group.id, update);
    });
  }

  setAnnotationsVisibilityByTakeoffId(takeOffIdsByDrawingId: TakeOffIdsByDrawingId[], isVisible: boolean) {
    this.store.dispatch(
      AnnotationActions.setAnnotationsVisibilityByTakeoffId({
        takeOffIdsByDrawingIds: takeOffIdsByDrawingId,
        isVisible,
      })
    );
  }

  setAnnotationsVisibilityByGroupIds(groupIds: string[], isVisible: boolean) {
    this.store.dispatch(AnnotationActions.setAnnotationsVisibilityByGroupIds({ groupIds, isVisible }));
  }

  manuallyAlignDrawings(points: Array<{ key: string; value: number }>) {
    this.store.dispatch(AnnotationActions.manuallyAlignDrawings(points));
  }

  automaticallyAlignDrawings(
    image1Url: string,
    image2Url: string,
    features: number,
    percent: number,
    baseMatrix: string = null,
    rotation: number = 0
  ) {
    this.store.dispatch(
      AnnotationActions.automaticallyAlignDrawings(image1Url, image2Url, features, percent, baseMatrix, rotation)
    );
  }

  resetDrawingCompareMatrix() {
    this.store.dispatch(AnnotationActions.resetDrawingCompareMatrix());
  }

  linkAnnotationGroup(groupId: string, takeoffId: string) {
    this.store.dispatch(AnnotationActions.linkAnnotationGroup({ groupId, takeoffId }));
  }

  unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {
    this.store.dispatch(AnnotationActions.unlinkTakeoffs({ unlinkTakeoffIds }));
  }

  saveLinkedViewAnnotations(linkedViewAnnotationGroupSaveObjects: AnnotationGroupSaveObject[]) {
    this.store.dispatch(AnnotationActions.saveLinkedViewAnnotations(linkedViewAnnotationGroupSaveObjects));
  }

  updateLinkedViewAnnotation(linkedViewAnnotationGroup: AnnotationGroup, viewport: TransformMatrix) {
    this.store.dispatch(AnnotationActions.updateLinkedViewAnnotation(linkedViewAnnotationGroup, viewport));
  }

  deleteLinkedViewAnnotations(linkedViewAnnotationGroupSaveObjects: AnnotationGroupSaveObject[]) {
    this.store.dispatch(AnnotationActions.deleteLinkedViewAnnotations(linkedViewAnnotationGroupSaveObjects));
  }

  updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds: DescriptionByTakeoffIds[]) {
    this.store.dispatch(AnnotationActions.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds));
  }

  toggleAnnotationDetailsPanel() {
    this.store.dispatch(AnnotationActions.toggleAnnotationDetailsPanel());
  }

  toggleEstimatingFilters(isEstimatingFilteringEnabled: boolean) {
    this.store.dispatch(AnnotationActions.toggleEstimatingFilters(isEstimatingFilteringEnabled));
  }

  saveAnnotationGroupsByAction(annotationGroups: AnnotationGroupSaveObject[]) {
    if (annotationGroups.length < 1) {
      return;
    }

    const actionType = annotationGroups[0].actionType;
    if (actionType === ActionType.split) {
      this.splitSaveAnnotationGroups(annotationGroups);
    } else if (actionType === ActionType.merge) {
      this.mergeSaveAnnotationGroups(annotationGroups);
    } else if (actionType === ActionType.deleteLinkedView) {
      this.deleteLinkedViewAnnotations(annotationGroups);
    } else {
      this.saveAnnotationGroups(annotationGroups);
    }
  }

  updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number) {
    this.store.dispatch(AnnotationActions.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue));
  }

  handleGroupDeletion(groupToDeleteId: string) {
    const annotationGroupToDelete = this.annotationGroups().find((group) => group.id === groupToDeleteId);
    if ('takeoffId' in annotationGroupToDelete.annotations[0] && annotationGroupToDelete.annotations[0].takeoffId) {
      this.store.dispatch(AnnotationActions.linkedAnnotationGroupsDeletionRequiresHandling(annotationGroupToDelete));
    } else {
      this.deleteAnnotationGroupById(groupToDeleteId);
    }
  }

  deleteAnnotationGroupsByItemIds(itemIds: string[]) {
    this.store.dispatch(AnnotationActions.deleteAnnotationGroupsByItemIds(itemIds));
  }

  updateFilterTakeoffIds(takeoffIds: string[]) {
    this.store.dispatch(AnnotationActions.updateFilterTakeoffIds(takeoffIds));
  }

  updateAnnotationBaseFilters(baseFilters: AnnotationFilterState) {
    this.store.dispatch(AnnotationActions.updateAnnotationBaseFilters(baseFilters));
  }

  setOrderAndSaveAnnotationGroups(groupIds: string[], orderDirection: OrderDirection) {
    this.store.dispatch(AnnotationActions.setOrderAndSaveAnnotationGroups(groupIds, orderDirection));
  }

  handleGroupPersistence(data: AnnotationGroupPersistenceData) {
    if (data.groupsToSave.some((group) => group.estimateLineItemId)) {
      this.store.dispatch(AnnotationActions.linkedAnnotationGroupsPersistenceRequiresHandling(data));
    } else {
      this.persistGroups(data);
    }
  }

  persistGroups(data: AnnotationGroupPersistenceData) {
    const payload: AnnotationGroupSaveObject[] = [];
    data.groupsToSave.forEach((group) => {
      payload.push({
        annotationGroup: group,
        actionType: data.actionType,
        crudOperation: CrudOperation.save,
      });
    });
    data.groupIdsToDelete.forEach((groupIdToDelete) => {
      payload.push({
        annotationGroup: { id: groupIdToDelete, annotations: [] } as AnnotationGroup,
        actionType: data.actionType,
        crudOperation: CrudOperation.delete,
      });
    });
    this.saveAnnotationGroupsByAction(payload);
  }
}
