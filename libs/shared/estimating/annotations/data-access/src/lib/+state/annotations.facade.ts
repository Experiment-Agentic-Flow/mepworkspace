import { Injectable } from '@angular/core';

import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationPropertiesToUpdate,
  DescriptionByTakeoffIds,
  MeasurementReportRequest,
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
import { Store } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import * as AnnotationActions from './annotations.actions';
import { AnnotationsPartialState } from './annotations.reducer';
import { annotationsQuery } from './annotations.selectors';
const { GROUP_TYPE } = AnnotationsConstants;

@Injectable()
export class AnnotationsFacade {
  annotationGroups$ = this.store.select(annotationsQuery.getAnnotationGroups);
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

  currentLineItemQuantity$ = this.store.select(annotationsQuery.getCurrentAnnotationGroup).pipe(
    map((group) => {
      if (!group?.estimateLineItemId || !group.annotations) {
        return undefined;
      }

      const { countedLength, countedCount } = this.annotationQuantityProcessor.getGroupQuantities(group);

      const isLengthBased = group.measureType === 'length';
      return isLengthBased ? countedLength : countedCount;
    })
  );
  currentAnnotationQuantities$ = this.store.select(annotationsQuery.getCurrentAnnotationGroup).pipe(
    map((group) => {
      if (!group?.estimateLineItemId || !group.annotations) {
        return undefined;
      }

      const { countedLength, countedCount } = this.annotationQuantityProcessor.getGroupQuantities(group);

      return { countedLength, countedCount };
    })
  );
  currentAnnotation$ = this.store.select(annotationsQuery.getCurrentAnnotationGroup);
  isAnnotationGroupUpdated$ = this.store.select(annotationsQuery.getIsAnnotationGroupUpdated);
  isAnnotationGroupDeleted$ = this.store.select(annotationsQuery.getIsAnnotationGroupDeleted);
  isAnnotationGroupError$ = this.store.select(annotationsQuery.getIsAnnotationGroupError);
  activeCanvasCommand$ = this.store.select(annotationsQuery.getActiveCanvasCommand);
  takeoffActive$ = this.store.select(annotationsQuery.getIsTakeoffActive);
  isAnnotationScaleUpdated$ = this.store.select(annotationsQuery.getIsAnnotationScaleUpdated);
  annotationGroupType$ = this.store.select(annotationsQuery.getAnnotationGroupType);
  currentAdderOrElevationValue$ = this.store.select(annotationsQuery.getcurrentAdderOrElevationValue);

  annotationLength$ = this.store.select(annotationsQuery.getSelectedAnnotationGroup).pipe(
    map((annotationGroup) => {
      const groupType = annotationGroup?.annotations[0].groupType;

      if (groupType === GROUP_TYPE.dimensionLine || groupType === GROUP_TYPE.connectedLine) {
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

  selectedAnnotationSegmentsCount$ = this.store.select(annotationsQuery.getSelectedAnnotationGroup).pipe(
    map((annotationGroup) => {
      if (annotationGroup?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine) {
        const { countedSegments, totalSegments } = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        return { countedSegments, totalCount: totalSegments };
      }
      return { countedSegments: 0, totalCount: 0 };
    })
  );

  selectedAnnotationGroup$ = this.store.select(annotationsQuery.getSelectedAnnotationGroup);
  selectedAnnotationStyleId$ = this.store.select(annotationsQuery.getSelectedAnnotationStyleId);
  selectedAnnotationLayerId$ = this.store.select(annotationsQuery.getSelectedAnnotationLayerId);
  selectedAnnotationId$ = this.store.select(annotationsQuery.getSelectedAnnotationId);
  selectedAnnotationIds$ = this.store.select(annotationsQuery.getSelectedAnnotationIds);
  selectedCountAnnotations$ = this.store.select(annotationsQuery.getSelectedCountAnnotations);
  countedValueByAnnotationId$ = this.store.select(annotationsQuery.getCountedValueByAnnotationId);
  selectedConnectedLineCircleAnnotation$ = this.store.select(annotationsQuery.getSelectedConnectedLineCircleAnnotation);
  selectedAnnotationHasAdderOrElevation$ = this.store.select(annotationsQuery.getSelectedAnnotationHasAdderOrElevation);
  selectedAnnotationsAdderElevation$ = this.store.select(annotationsQuery.getSelectedAnnotationsAdderElevation);
  selectedCircleAnnotations$ = this.store.select(annotationsQuery.getSelectedCircleAnnotations);
  drawingCompareMatrix$ = this.store.select(annotationsQuery.getDrawingCompareMatrix);
  selectedAnnotationSegmentDetails$ = this.store.select(annotationsQuery.getSelectedAnnotationSegmentDetails);
  isCloneAndUnlinkAnnotationsComplete$ = this.store.select(annotationsQuery.getIsCloneAndUnlinkAnnotationsComplete);
  isCloneAndUnlinkAnnotationsError$ = this.store.select(annotationsQuery.getIsCloneAndUnlinkAnnotationsError);
  showRenameCurrentDrawingForm$ = this.store.select(annotationsQuery.getShowRenameCurrentDrawingForm);
  isAnnotationDetailsPanelPinned$ = this.store.select(annotationsQuery.getIsAnnotationDetailsPanelPinned);
  isAnnotationDetailsPanelOpen$ = this.store.select(annotationsQuery.getShowAnnotationDetailsPanel);
  isEstimatingFilteringEnabled$ = this.store.select(annotationsQuery.getIsEstimatingFilteringEnabled);
  isMeasurementReportInProgress$ = this.store.select(annotationsQuery.getIsMeasurementReportInProgress);
  isAutoAlignComplete$ = this.store.select(annotationsQuery.getIsAutoAlignComplete);

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private store: Store<AnnotationsPartialState>
  ) {}

  createAnnotationGroup(payload: any) {
    if (payload) {
      const groupId = Guid.create().toString();
      payload.id = groupId;
    }
    this.store.dispatch(AnnotationActions.createAnnotationGroup(payload));
  }

  updateCurrentAnnotationGroup(partialGroup: Partial<AnnotationGroup>) {
    this.store.dispatch(AnnotationActions.updateCurrentAnnotationGroup(partialGroup));
  }

  updateAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.store.dispatch(AnnotationActions.updateAnnotationGroup(annotationGroup));
  }

  cancelTakeoff() {
    this.store.dispatch(AnnotationActions.cancelTakeoff());
  }

  cancelRun() {
    this.store.dispatch(AnnotationActions.cancelRun());
  }

  persistAnnotation(annotation: AnnotationGroup) {
    this.store.dispatch(AnnotationActions.saveAnnotationGroupSuccess(annotation));
  }

  resetCurrentTakeoff() {
    this.store.dispatch(AnnotationActions.resetCurrentTakeoff());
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

  setSelectedAnnotationGroup(annotationGroupId: string) {
    this.store.dispatch(AnnotationActions.setSelectedAnnotation(annotationGroupId));
  }

  clearSelectedAnnotationGroup() {
    this.store.dispatch(AnnotationActions.clearSelectedAnnotation());
  }

  selectedAnnotationStyleChanged(styleId: string, styleLevel: StyleLevel) {
    if (styleLevel == StyleLevel.Company) {
      this.store.dispatch(AnnotationActions.annotationCompanyStyleChanged(styleId));
    } else {
      this.store.dispatch(AnnotationActions.annotationJobStyleChanged(styleId));
    }
  }

  setSelectedAnnotationIds(annotationIds: string[]) {
    this.store.dispatch(AnnotationActions.setSelectedAnnotationIds(annotationIds));
  }

  clearSelectedAnnotationIds() {
    this.store.dispatch(AnnotationActions.clearSelectedAnnotationIds());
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

  selectedAnnotationPointTextChanged(pointText: string) {
    this.store.dispatch(AnnotationActions.annotationPointTextChanged(pointText));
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

  toggleRenameCurrentDrawingForm(showRenameCurrentDrawingForm: boolean) {
    this.store.dispatch(AnnotationActions.toggleRenameCurrentDrawingForm(showRenameCurrentDrawingForm));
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
}
