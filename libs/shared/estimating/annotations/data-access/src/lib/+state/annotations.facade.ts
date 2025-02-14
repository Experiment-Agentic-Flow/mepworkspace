import { Injectable } from '@angular/core';
import { AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  ActionType,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  AnnotationPropertiesToUpdate,
  CrudOperation,
  DescriptionByTakeoffIds,
  MeasurementReportRequest,
  OrderDirection,
  TakeOffIdsByDrawingId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { Store } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import { Observable, firstValueFrom, of } from 'rxjs';
import { filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
import * as AnnotationActions from './annotations.actions';
import { AnnotationsPartialState } from './annotations.reducer';
import { AnnotationsSelectors } from './annotations.selectors';

@Injectable()
export class AnnotationsFacade {
  annotationGroups = this.store.selectSignal(this.annotationsSelectors.getAnnotationGroups);
  annotationGroups$ = toObservable(this.annotationGroups);

  pendingAnnotationGroupsById$ = this.store.select(this.annotationsSelectors.getPendingAnnotationGroupsById);

  annotationsSaved = this.store.selectSignal(this.annotationsSelectors.getAnnotationsSaved);
  annotationsSaved$ = toObservable(this.annotationsSaved);

  annotationsDeleted$ = this.store.select(this.annotationsSelectors.getAnnotationsDeleted);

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

  currentAnnotationLinkedQty$ = this.store.select(this.annotationsSelectors.getCurrentAnnotationGroup).pipe(
    map((group) => {
      if (!group?.estimateLineItemId || !group.annotations) {
        return undefined;
      }

      return this.annotationQuantityProcessor.getGroupQuantities(group);
    })
  );

  currentAnnotation$ = this.store.select(this.annotationsSelectors.getCurrentAnnotationGroup);
  isAnnotationGroupUpdated$ = this.store.select(this.annotationsSelectors.getIsAnnotationGroupUpdated);
  isAnnotationGroupDeleted$ = this.store.select(this.annotationsSelectors.getIsAnnotationGroupDeleted);
  isAnnotationGroupError$ = this.store.select(this.annotationsSelectors.getIsAnnotationGroupError);
  isAnnotationScaleUpdated$ = this.store.select(this.annotationsSelectors.getIsAnnotationScaleUpdated);
  annotationGroupType$ = this.store.select(this.annotationsSelectors.getAnnotationGroupType);
  currentAdderOrElevationValue$ = this.store.select(this.annotationsSelectors.getCurrentAdderOrElevationValue);
  currentAdderOrElevationValue = toSignal(this.currentAdderOrElevationValue$);
  promptDeleteLinkedGroupId$ = this.store.select(this.annotationsSelectors.getPromptDeleteLinkedGroupId);

  annotationLength$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationGroup).pipe(
    map((annotationGroup) => {
      const groupType = annotationGroup?.annotations[0].groupType;

      if (groupType === AnnotationGroupType.dimension || groupType === AnnotationGroupType.lengthTakeoff) {
        const { countedLength } = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        return parseFloat(countedLength.toFixed(2));
      }
    })
  );

  annotationCount$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationGroup).pipe(
    map((annotationGroup) => {
      if (this.annotationObjectInfo.isCountable(annotationGroup?.annotations[0])) {
        const { countedCount, totalCount } = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        return {
          counted: countedCount,
          totalCount,
        };
      }
    })
  );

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

  selectedAnnotationSegmentsCount$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationGroup).pipe(
    map((annotationGroup) => {
      if (annotationGroup?.annotations[0].groupType === AnnotationGroupType.lengthTakeoff) {
        const { countedSegments, totalSegments } = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        return { countedSegments, totalCount: totalSegments };
      }
      return { countedSegments: 0, totalCount: 0 };
    })
  );

  /**
   * Emits:
   * * `AnnotationGroup` if a single annotation group is selected;
   * * `undefined` if 0 or more than 1 annotation groups are selected.
   * @deprecated Use `selectedAnnotationGroups$` instead (multiple annotation groups can be selected at the same time).
   */
  selectedAnnotationGroup$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationGroup);
  selectionFromExternal$ = this.store.select(this.annotationsSelectors.getSelectionFromExternal);

  selectedAnnotationGroups$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationGroups);
  selectedAnnotationStyleId$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationStyleId);
  selectedAnnotationLayerId$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationLayerId);
  /** @deprecated Multiple annotations can be selected at the same time. This is potentially just one of many. */
  selectedAnnotationId$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationId);
  /** @deprecated Multiple annotations can be selected at the same time. This is potentially just one of many. */
  selectedAnnotation$ = this.store.select(this.annotationsSelectors.getSelectedAnnotation);
  selectedAnnotationIds$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationIds);
  selectedCountAnnotations$ = this.store.select(this.annotationsSelectors.getSelectedCountAnnotations);
  countedValueByAnnotationId$ = this.store.select(this.annotationsSelectors.getCountedValueByAnnotationId);
  selectedAnnotationHasAdderOrElevation$ = this.store.select(
    this.annotationsSelectors.getSelectedAnnotationHasAdderOrElevation
  );
  selectedAnnotationsAdderElevation$ = this.store.select(
    this.annotationsSelectors.getSelectedAnnotationsAdderElevation
  );
  selectedCircleAnnotations$ = this.store.select(this.annotationsSelectors.getSelectedCircleAnnotations);
  drawingCompareMatrix$ = this.store.select(this.annotationsSelectors.getDrawingCompareMatrix);
  selectedAnnotationSegmentDetails$ = this.store.select(this.annotationsSelectors.getSelectedAnnotationSegmentDetails);
  isAnnotationDetailsPanelPinned$ = this.store.select(this.annotationsSelectors.getIsAnnotationDetailsPanelPinned);
  isAnnotationDetailsPanelOpen$ = this.store.select(this.annotationsSelectors.getShowAnnotationDetailsPanel);
  isEstimatingFilteringEnabled$ = this.store.select(this.annotationsSelectors.getIsEstimatingFilteringEnabled);
  isMeasurementReportInProgress$ = this.store.select(this.annotationsSelectors.getIsMeasurementReportInProgress);
  isAutoAlignComplete$ = this.store.select(this.annotationsSelectors.getIsAutoAlignComplete);
  isDrawingAlignError$ = this.store.select(this.annotationsSelectors.getIsDrawingAlignError);
  filterTakeoffIds$ = this.store.select(this.annotationsSelectors.getFilterTakeoffIds);
  anyFilterTakeoffIds$ = this.store.select(this.annotationsSelectors.getAnyFilterTakeoffIds);
  baseFilters$ = this.store.select(this.annotationsSelectors.getBaseFilters);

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

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationsSelectors: AnnotationsSelectors,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private store: Store<AnnotationsPartialState>
  ) {}

  setCurrentAnnotationGroup(group: AnnotationGroup) {
    this.store.dispatch(AnnotationActions.setCurrentAnnotationGroup(group));
  }

  resetCurrentAnnotationGroup() {
    this.store.dispatch(AnnotationActions.resetCurrentAnnotationGroup());
  }

  updateAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.store.dispatch(AnnotationActions.updateAnnotationGroup(annotationGroup));
  }

  loadAnnotationsForDrawing(drawingId: string) {
    this.store.dispatch(AnnotationActions.loadDrawingAnnotations(drawingId));
  }

  deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId: string) {
    this.store.dispatch(AnnotationActions.deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId));
  }

  deleteAnnotationGroupById(id: string) {
    this.store.dispatch(AnnotationActions.deleteAnnotationGroupById(id));
  }

  saveNonTakeoffAnnotations(annotationGroup: AnnotationGroup) {
    this.store.dispatch(AnnotationActions.saveNonTakeoffAnnotations(annotationGroup));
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
    this.store.dispatch(AnnotationActions.setPendingAnnotationGroup(group));
  }

  /**
   * Commits (saves) a previously set pending annotation group to the server.
   */
  commitPendingAnnotationGroup(groupId: string, patch: (group: AnnotationGroup) => void) {
    this.pendingAnnotationGroupsById$.pipe(take(1)).subscribe((pendingGroupsById) => {
      const pendingGroup = pendingGroupsById[groupId];
      if (!pendingGroup) {
        console.error(`Failed to find pending annotation group by id: ${groupId}`);
        return;
      }

      const group: AnnotationGroup = cloneDeep(pendingGroup);
      patch(group);

      this.store.dispatch(AnnotationActions.commitPendingAnnotationGroup(group));
    });
  }

  discardPendingAnnotationGroup(groupId: string) {
    this.store.dispatch(AnnotationActions.discardPendingAnnotationGroup(groupId));
  }

  splitSaveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.store.dispatch(AnnotationActions.splitSaveAnnotationGroups(annotationGroups));
  }

  mergeSaveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.store.dispatch(AnnotationActions.mergeSaveAnnotationGroups(annotationGroups));
  }

  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.store.dispatch(AnnotationActions.updateAnnotationScale(drawingId, scaleMultiplierRatio));
  }

  setSelectedAnnotations(annotationIds: string[], isExternal: boolean = false) {
    this.store.dispatch(AnnotationActions.setSelectedAnnotations(annotationIds, isExternal));
  }

  clearSelectedAnnotations() {
    this.store.dispatch(AnnotationActions.clearSelectedAnnotations());
  }

  selectedAnnotationJobStyleChanged(styleId: string) {
    this.store.dispatch(AnnotationActions.annotationJobStyleChanged(styleId));
  }

  includeInCount(counted: boolean) {
    this.store.dispatch(AnnotationActions.includeInCount(counted));
  }

  includeInLength(counted: boolean) {
    this.store.dispatch(AnnotationActions.includeInLength(counted));
  }

  selectedAnnotationNoteTextChanged(text: string) {
    this.store.dispatch(AnnotationActions.annotationNoteTextChanged(text));
  }

  selectedAnnotationWorkspaceLabelChanged(label: string) {
    this.store.dispatch(AnnotationActions.annotationWorkspaceLabelChanged(label));
  }

  selectedAnnotationWorkspaceDetailScaleChanged(detailScale: Scale) {
    this.store.dispatch(AnnotationActions.annotationWorkspaceDetailScaleChanged(detailScale));
  }

  selectedAnnotationLayerChanged(layerId: string) {
    this.store.dispatch(AnnotationActions.annotationLayerChanged(layerId));
  }

  selectedAnnotationAdderElevationChanged(value: number, adderOrElevation: string) {
    this.store.dispatch(AnnotationActions.annotationAdderElevationValueChanged(value, adderOrElevation));
  }

  updateAnnotationProperties(annotationPropertiesToUpdate: AnnotationPropertiesToUpdate) {
    this.store.dispatch(AnnotationActions.updateAnnotationProperties(annotationPropertiesToUpdate));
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

  pinAnnotationDetailsPanel(isAnnotationDetailsPanelPinned: boolean) {
    this.store.dispatch(AnnotationActions.pinAnnotationDetailsPanel(isAnnotationDetailsPanelPinned));
  }

  toggleAnnotationDetailsPanel(isAnnotationDetailsPanelOpen: boolean) {
    this.store.dispatch(AnnotationActions.toggleAnnotationDetailsPanel(isAnnotationDetailsPanelOpen));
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
    } else if (actionType === ActionType.linkedViewDelete) {
      this.deleteLinkedViewAnnotations(annotationGroups);
    } else {
      this.saveAnnotationGroups(annotationGroups);
    }
  }

  getMeasurementReportData(measurementReportRequestObject: MeasurementReportRequest, estimateName: string) {
    this.store.dispatch(AnnotationActions.getMeasurementReportData(measurementReportRequestObject, estimateName));
  }

  updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number) {
    this.store.dispatch(AnnotationActions.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue));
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

  promptDeleteLinkedGroup(annotationGroupId: string) {
    this.store.dispatch(AnnotationActions.promptDeleteLinkedGroupId(annotationGroupId));
  }

  cancelDeleteLinkedGroup() {
    this.store.dispatch(AnnotationActions.deleteLinkedGroupCancelled());
  }

  handleGroupPersistence(data: AnnotationGroupPersistenceData) {
    if (
      data.groupsToCreate.some((group) => group.estimateLineItemId) ||
      data.groupsToUpdate.some((group) => group.estimateLineItemId)
    ) {
      this.store.dispatch(AnnotationActions.linkedAnnotationGroupsPersistenceRequiresHandling(data));
    } else {
      this.persistGroups(data);
    }
  }

  persistGroups(data: AnnotationGroupPersistenceData) {
    const payload: AnnotationGroupSaveObject[] = [];
    data.groupsToCreate.forEach((group) => {
      payload.push({
        annotationGroup: group,
        actionType: data.actionType,
        crudOperation: CrudOperation.save,
      });
    });
    data.groupsToUpdate.forEach((group) => {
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

  async confirmDeleteLinkedGroup() {
    const annotationGroups = await firstValueFrom(this.annotationGroups$);
    const annotationGroupIdToDelete = await firstValueFrom(this.promptDeleteLinkedGroupId$);

    const annotationGroupToDelete = annotationGroups.find((group) => group.id === annotationGroupIdToDelete);

    this.store.dispatch(AnnotationActions.deleteLinkedGroupConfirmed(annotationGroupToDelete));
  }
}
