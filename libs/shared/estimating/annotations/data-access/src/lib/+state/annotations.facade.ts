import { Injectable } from '@angular/core';

import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationPropertiesToUpdate,
  DescriptionByTakeoffIds,
  TakeOffIdsByDrawingId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationsConstants,
} from '@hcworkspace/shared/estimating/annotations/util';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { Store } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import { map } from 'rxjs/operators';
import * as AnnotationActions from './annotations.actions';
import { AnnotationsPartialState } from './annotations.reducer';
import { annotationsQuery } from './annotations.selectors';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
const { GROUP_TYPE } = AnnotationsConstants;

@Injectable()
export class AnnotationsFacade {
  annotationGroups$ = this.store.select(annotationsQuery.getAnnotationGroups);
  annotationsSaved$ = this.store.select(annotationsQuery.getAnnotationsSaved);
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
  annotationLength$ = this.store.select(annotationsQuery.getSelectedAnnotationGroupWithProperties).pipe(
    map((detail) => {
      const group = detail.group;
      if (this.annotationObjectInfo.isMultiPageRun(group)) {
        return detail.properties?.totalLength;
      } else {
        const groupType = group?.annotations[0].groupType;
        if (groupType === GROUP_TYPE.dimensionLine || groupType === GROUP_TYPE.connectedLine) {
          const { countedLength } = this.annotationQuantityProcessor.getGroupQuantities(group);
          return parseFloat(countedLength.toFixed(2));
        }
      }
    })
  );
  annotationCount$ = this.store.select(annotationsQuery.getSelectedAnnotationGroupWithProperties).pipe(
    map((detail) => {
      const group = detail.group;
      if (this.annotationObjectInfo.isMultiPageRun(group)) {
        return detail.properties?.countDetail;
      } else {
        if (this.annotationObjectInfo.isCountable(group?.annotations[0])) {
          const { countedCount, totalCount } = this.annotationQuantityProcessor.getGroupQuantities(group);
          return {
            counted: countedCount,
            totalCount,
          };
        }
      }
    })
  );
  selectedAnnotationSegmentsCount$ = this.store.select(annotationsQuery.getSelectedAnnotationGroupWithProperties).pipe(
    map((detail) => {
      const group = detail.group;
      if (this.annotationObjectInfo.isMultiPageRun(group)) {
        return {
          countedSegments: detail.properties?.segmentDetail.counted,
          totalCount: detail.properties?.segmentDetail.totalCount,
        };
      } else {
        if (group?.annotations[0].groupType === AnnotationsConstants.GROUP_TYPE.connectedLine) {
          const { countedSegments, totalSegments } = this.annotationQuantityProcessor.getGroupQuantities(group);
          return { countedSegments, totalCount: totalSegments };
        }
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
  isMultiPageRunAnnotationSelected$ = this.store.select(annotationsQuery.getIsMultiPageRunAnnotationSelected);
  drawingCompareMatrix$ = this.store.select(annotationsQuery.getDrawingCompareMatrix);
  selectedAnnotationSegmentDetails$ = this.store.select(annotationsQuery.getselectedAnnotationSegmentDetails);
  isCloneAndUnlinkAnnotationsComplete$ = this.store.select(annotationsQuery.getIsCloneAndUnlinkAnnotationsComplete);
  isCloneAndUnlinkAnnotationsError$ = this.store.select(annotationsQuery.getIsCloneAndUnlinkAnnotationsError);
  showRenameCurrentDrawingForm$ = this.store.select(annotationsQuery.getShowRenameCurrentDrawingForm);
  isAnnotationDetailsPanelPinned$ = this.store.select(annotationsQuery.getIsAnnotationDetailsPanelPinned);
  isAnnotationDetailsPanelOpen$ = this.store.select(annotationsQuery.getShowAnnotationDetailsPanel);
  isEstimatingFilteringEnabled$ = this.store.select(annotationsQuery.getIsEstimatingFilteringEnabled);
  showMeasurementReportData$ = this.store.select(annotationsQuery.getShowMeasurementReportData);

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

  selectedAnnotationStyleChanged(styleId: string) {
    this.store.dispatch(AnnotationActions.annotationStyleChanged(styleId));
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

  selectedAnnotationColorChanged(annotationProperty: string, color: string) {
    this.store.dispatch(AnnotationActions.annotationColorChanged(annotationProperty, color));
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

  getMeasurementReportData(estimateId: string, estimateName: string) {
    this.store.dispatch(AnnotationActions.getMeasurementReportData(estimateId, estimateName));
  }

  toggleMeasurementReportData(showMeasurementReportData: boolean) {
    this.store.dispatch(AnnotationActions.toggleMeasurementReportData(showMeasurementReportData));
  }
}
