import { Injectable } from '@angular/core';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  AnnotationPropertiesToUpdate,
  DescriptionByTakeoffIds,
  MeasurementReportRequest,
  OrderDirection,
  TakeOffIdsByDrawingId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationsConstants,
} from '@hcworkspace/shared/estimating/annotations/util';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Store } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import { firstValueFrom, Observable, of } from 'rxjs';
import { filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
import * as AnnotationActions from './annotations.actions';
import { AnnotationsPartialState } from './annotations.reducer';
import { annotationsQuery } from './annotations.selectors';

@Injectable()
export class AnnotationsFacade {
  annotationGroups$ = this.store.select(annotationsQuery.getAnnotationGroups);
  pendingAnnotationGroupsById$ = this.store.select(annotationsQuery.getPendingAnnotationGroupsById);

  annotationsSaved$ = this.store.select(annotationsQuery.getAnnotationsSaved);
  annotationsDeleted$ = this.store.select(annotationsQuery.getAnnotationsDeleted);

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

  currentAnnotationLinkedQty$ = this.store.select(annotationsQuery.getCurrentAnnotationGroup).pipe(
    map((group) => {
      if (!group?.estimateLineItemId || !group.annotations) {
        return undefined;
      }

      return this.annotationQuantityProcessor.getGroupQuantities(group);
    })
  );

  promptDeleteLinkedGroupId$ = this.store.select(annotationsQuery.getPromptDeleteLinkedGroupId);
  currentAnnotation$ = this.store.select(annotationsQuery.getCurrentAnnotationGroup);
  isAnnotationGroupUpdated$ = this.store.select(annotationsQuery.getIsAnnotationGroupUpdated);
  isAnnotationGroupDeleted$ = this.store.select(annotationsQuery.getIsAnnotationGroupDeleted);
  isAnnotationGroupError$ = this.store.select(annotationsQuery.getIsAnnotationGroupError);
  activeCanvasCommand$ = this.store.select(annotationsQuery.getActiveCanvasCommand);
  isAnnotationScaleUpdated$ = this.store.select(annotationsQuery.getIsAnnotationScaleUpdated);
  annotationGroupType$ = this.store.select(annotationsQuery.getAnnotationGroupType);
  currentAdderOrElevationValue$ = this.store.select(annotationsQuery.getCurrentAdderOrElevationValue);

  annotationLength$ = this.store.select(annotationsQuery.getSelectedAnnotationGroup).pipe(
    map((annotationGroup) => {
      const groupType = annotationGroup?.annotations[0].groupType;

      if (groupType === AnnotationGroupType.dimension || groupType === AnnotationGroupType.lengthTakeoff) {
        const { countedLength } = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        return parseFloat(countedLength.toFixed(2));
      }
    })
  );

  annotationCount$ = this.store.select(annotationsQuery.getSelectedAnnotationGroup).pipe(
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

  selectedGroupAdderInfo$ = this.store.select(annotationsQuery.getSelectedGroupAdders).pipe(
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

  selectedAnnotationSegmentsCount$ = this.store.select(annotationsQuery.getSelectedAnnotationGroup).pipe(
    map((annotationGroup) => {
      if (annotationGroup?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine) {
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
  selectedAnnotationGroup$ = this.store.select(annotationsQuery.getSelectedAnnotationGroup);
  selectionFromExternal$ = this.store.select(annotationsQuery.getSelectionFromExternal);

  selectedAnnotationGroups$ = this.store.select(annotationsQuery.getSelectedAnnotationGroups);
  selectedAnnotationStyleId$ = this.store.select(annotationsQuery.getSelectedAnnotationStyleId);
  selectedAnnotationLayerId$ = this.store.select(annotationsQuery.getSelectedAnnotationLayerId);
  selectedAnnotationId$ = this.store.select(annotationsQuery.getSelectedAnnotationId);
  selectedAnnotation$ = this.store.select(annotationsQuery.getSelectedAnnotation);
  selectedAnnotationIds$ = this.store.select(annotationsQuery.getSelectedAnnotationIds);
  selectedCountAnnotations$ = this.store.select(annotationsQuery.getSelectedCountAnnotations);
  countedValueByAnnotationId$ = this.store.select(annotationsQuery.getCountedValueByAnnotationId);
  selectedAnnotationHasAdderOrElevation$ = this.store.select(annotationsQuery.getSelectedAnnotationHasAdderOrElevation);
  selectedAnnotationsAdderElevation$ = this.store.select(annotationsQuery.getSelectedAnnotationsAdderElevation);
  selectedCircleAnnotations$ = this.store.select(annotationsQuery.getSelectedCircleAnnotations);
  drawingCompareMatrix$ = this.store.select(annotationsQuery.getDrawingCompareMatrix);
  selectedAnnotationSegmentDetails$ = this.store.select(annotationsQuery.getSelectedAnnotationSegmentDetails);
  isCloneAndUnlinkAnnotationsComplete$ = this.store.select(annotationsQuery.getIsCloneAndUnlinkAnnotationsComplete);
  isCloneAndUnlinkAnnotationsError$ = this.store.select(annotationsQuery.getIsCloneAndUnlinkAnnotationsError);
  isAnnotationDetailsPanelPinned$ = this.store.select(annotationsQuery.getIsAnnotationDetailsPanelPinned);
  isAnnotationDetailsPanelOpen$ = this.store.select(annotationsQuery.getShowAnnotationDetailsPanel);
  isEstimatingFilteringEnabled$ = this.store.select(annotationsQuery.getIsEstimatingFilteringEnabled);
  isMeasurementReportInProgress$ = this.store.select(annotationsQuery.getIsMeasurementReportInProgress);
  isAutoAlignComplete$ = this.store.select(annotationsQuery.getIsAutoAlignComplete);
  isDrawingAlignError$ = this.store.select(annotationsQuery.getIsDrawingAlignError);
  maxOrder$ = this.store.select(annotationsQuery.getMaxOrder);
  minOrder$ = this.store.select(annotationsQuery.getMinOrder);

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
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

  setActiveCanvasCommand(command: CanvasCommand) {
    this.store.dispatch(AnnotationActions.setActiveCanvasCommand(command));
  }

  clearActiveCanvasCommand() {
    this.store.dispatch(AnnotationActions.clearActiveCanvasCommand());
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

  cloneAndUnlinkAnnotations(originalDrawingId: string, revisedDrawingId: string) {
    this.store.dispatch(AnnotationActions.cloneAndUnlinkAnnotations(originalDrawingId, revisedDrawingId));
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
    const actionType = annotationGroups[0].actionType;
    if (actionType === ActionType.split) {
      this.splitSaveAnnotationGroups(annotationGroups);
    } else if (actionType === ActionType.merge) {
      this.mergeSaveAnnotationGroups(annotationGroups);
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

  setOrderAndSaveAnnotationGroups(groupIds: string[], orderDirection: OrderDirection) {
    this.store.dispatch(AnnotationActions.setOrderAndSaveAnnotationGroups(groupIds, orderDirection));
  }

  promptDeleteLinkedGroup(annotationGroupId: string) {
    this.store.dispatch(AnnotationActions.promptDeleteLinkedGroupId(annotationGroupId));
  }

  cancelDeleteLinkedGroup() {
    this.store.dispatch(AnnotationActions.deleteLinkedGroupCancelled());
  }

  async confirmDeleteLinkedGroup() {
    const annotationGroups = await firstValueFrom(this.annotationGroups$);
    const annotationGroupIdToDelete = await firstValueFrom(this.promptDeleteLinkedGroupId$);

    const annotationGroupToDelete = annotationGroups.find((group) => group.id === annotationGroupIdToDelete);

    this.store.dispatch(AnnotationActions.deleteLinkedGroupConfirmed(annotationGroupToDelete));
  }
}
