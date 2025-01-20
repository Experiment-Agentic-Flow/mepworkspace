import {
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationPropertiesToUpdate,
  DescriptionByTakeoffIds,
  MeasurementReportRequest,
  OrderDirection,
  TakeOffIdsByDrawingId,
  TakeOffIdsByDrawingIdAndMultiPageId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { createAction, props, union } from '@ngrx/store';

export const ANNOTATIONS_ACTIONS_SOURCE = 'Annotations';

export const initAnnotations = createAction('[Annotations] Init');

export const setCurrentAnnotationGroup = createAction(
  '[Annotations] Update Current Annotation Group',
  (group: AnnotationGroup) => ({ group })
);

export const resetCurrentAnnotationGroup = createAction('[Annotations] Reset Current Annotation Group');

export const saveAnnotationGroup = createAction('[Annotations] Save Annotations');

export const saveNonTakeoffAnnotations = createAction(
  '[Annotations] Save Non-Takeoff Annotations',
  (payload: AnnotationGroup) => ({ payload })
);

export const saveNonTakeoffAnnotationsSuccess = createAction(
  '[Annotations] Save Non-Takeoff Annotations Success',
  (payload: AnnotationGroup) => ({ payload })
);

export const saveNonTakeoffAnnotationsError = createAction('[Annotations] Save Non-Takeoff Annotations Error');

export const setPendingAnnotationGroup = createAction(
  '[Annotations] Set Pending Annotation Group',
  (group: AnnotationGroup) => ({ group })
);

export const commitPendingAnnotationGroup = createAction(
  '[Annotations] Commit Pending Annotation Group',
  (group: AnnotationGroup) => ({ group })
);

export const commitPendingAnnotationGroupSuccess = createAction(
  '[Annotations] Commit Pending Annotation Group Success',
  (group: AnnotationGroup) => ({ group })
);

export const commitPendingAnnotationGroupError = createAction(
  '[Annotations] Commit Pending Annotation Group Error',
  (error: any) => ({ error })
);

export const discardPendingAnnotationGroup = createAction(
  '[Annotations] Discard Pending Annotation Group',
  (groupId: string) => ({ groupId })
);

export const annotationsError = createAction('[Annotations] Annotations Error');

export const loadDrawingAnnotations = createAction('[Annotations] Load Drawing Annotations', (drawingId: string) => ({
  drawingId,
}));

export const loadDrawingAnnotationsSuccess = createAction(
  '[Annotations] Load Drawing Annotations Success',
  (annotationGroups: AnnotationGroup[]) => ({ annotationGroups })
);

export const loadDrawingAnnotationsError = createAction('[Annotations] Load Drawing Annotations Error');

export const deleteAnnotationGroupByEstimateLineItemId = createAction(
  '[Annotations] Delete Annotation Group By Estimate Line Item',
  (payload: string) => ({ payload })
);

export const deleteAnnotationGroupByEstimateLineItemIdSuccess = createAction(
  '[Annotations] Delete Annotation Group By Estimate Line Item Success',
  (payload: string) => ({ payload })
);

export const deleteAnnotationGroupByEstimateLineItemIdError = createAction(
  '[Annotations] Delete Annotation Group By Estimate Line Item Error'
);

export const deleteAnnotationGroupById = createAction(
  '[Annotations] Delete Annotation Group By id',
  (payload: string) => ({ payload })
);

export const deleteAnnotationGroupByIdSuccess = createAction(
  '[Annotations] Delete Annotation Group By id Success',
  (payload: string) => ({ payload })
);

export const deleteAnnotationGroupByIdError = createAction(
  '[Annotations] Delete Annotation Group By id Error',
  (groupId: string) => ({ groupId })
);

export const deleteAnnotationGroupsByIds = createAction(
  '[Annotations] Delete Annotation Groups By Ids',
  (deletedAnnotationGroupIds: string[]) => ({ deletedAnnotationGroupIds })
);

export const deleteAnnotationGroupsByIdsSuccess = createAction(
  '[Annotations] Delete Annotation Groups By Ids Success',
  (deletedAnnotationGroupIds: string[]) => ({ deletedAnnotationGroupIds })
);

export const deleteAnnotationGroupsByIdsError = createAction(
  '[Annotations] Delete Annotation Groups By Ids Error',
  (deletedAnnotationGroupIds: string[]) => ({ deletedAnnotationGroupIds })
);

export const updateAnnotationGroup = createAction(
  '[Annotations] Update AnnotationGroup',
  (payload: AnnotationGroup) => ({ payload })
);

export const updateAnnotationGroupSuccess = createAction(
  '[Annotations] Update Annotation Group Success',
  (payload: AnnotationGroup) => ({ payload })
);

export const setActiveCanvasCommand = createAction(
  '[Annotations] Set Active Canvas Command',
  (payload: CanvasCommand) => ({ payload })
);

export const clearActiveCanvasCommand = createAction('[Annotations] Clear Active Canvas Command');

export const updateAnnotationScale = createAction(
  '[Annotations] Update Annotations Scale',
  (drawingId: string, scaleMultiplierRatio: number) => ({ drawingId, scaleMultiplierRatio })
);

export const updateAnnotationScaleSuccess = createAction(
  '[Annotations] Update Annotations Scale Success',
  (drawingId: string, scaleMultiplierRatio: number) => ({ drawingId, scaleMultiplierRatio })
);

export const updateAnnotationScaleFailure = createAction(
  '[Annotations] Update Annotations Scale Failure',
  (message: any) => ({ message })
);

export const setSelectedAnnotations = createAction(
  '[Annotations] Set Selected Annotations',
  (annotationIds: string[], isExternal: boolean) => ({ annotationIds, isExternal })
);

export const annotationJobStyleChanged = createAction('[Annotations] Job Style Changed', (selectedStyleId: string) => ({
  selectedStyleId,
}));

export const clearSelectedAnnotations = createAction('[Annotations] Clear Selected Annotations');

export const includeInCount = createAction('[Annotations] Include In Count', (counted: boolean) => ({ counted }));

export const includeInLength = createAction('[Annotations] Include In Length', (counted: boolean) => ({ counted }));

export const annotationWorkspaceLabelChanged = createAction(
  '[Annotations] Workspace label Changed',
  (label: string) => ({ label })
);

export const annotationWorkspaceDetailScaleChanged = createAction(
  '[Annotations] Workspace detail scale Changed',
  (detailScale: Scale) => ({ detailScale })
);
export const annotationNoteTextChanged = createAction('[Annotations] Note text Changed', (text: string) => ({ text }));

export const saveAnnotationGroups = createAction(
  '[Annotations] Save Annotation Groups',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const saveAnnotationGroupsSuccess = createAction(
  '[Annotations] Save Annotation Groups Success',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const splitSaveAnnotationGroups = createAction(
  '[Annotations] Split Save Annotation Groups',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const splitSaveAnnotationGroupsSuccess = createAction(
  '[Annotations] Split Save Annotations Groups Success',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const mergeSaveAnnotationGroups = createAction(
  '[Annotations] Merge Save Annotation Groups',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const mergeSaveAnnotationGroupsSuccess = createAction(
  '[Annotations] Merge Save Annotations Groups Success',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const saveAnnotationGroupsError = createAction('[Annotations] Save Annotation Groups Error');

export const saveLinkedViewAnnotations = createAction(
  '[Annotations] Save Linked View Annotations',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const saveLinkedViewAnnotationsSuccess = createAction(
  '[Annotations] Save Linked View Annotations Success',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const saveLinkedViewAnnotationsError = createAction('[Annotations] Save Linked View Annotations Error');

export const updateLinkedViewAnnotation = createAction(
  '[Annotations] Update Linked View Annotation',
  (linkedView: AnnotationGroup, viewport: TransformMatrix) => ({ linkedView, viewport })
);

export const updateLinkedViewAnnotationSuccess = createAction(
  '[Annotations] Update Linked View Annotation Success',
  (payload: AnnotationGroup[]) => ({ payload })
);

export const updateLinkedViewAnnotationError = createAction('[Annotations] Update Linked View Annotation Error');

export const deleteLinkedViewAnnotations = createAction(
  '[Annotations] Delete Linked View Annotations',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const deleteLinkedViewAnnotationsSuccess = createAction(
  '[Annotations] Delete Linked View Annotations Success',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const deleteLinkedViewAnnotationsError = createAction('[Annotations] Delete Linked View Annotations Error');

export const annotationLayerChanged = createAction('[Annotations] Layers Changed', (selectedLayerId: string) => ({
  selectedLayerId,
}));

export const annotationAdderElevationValueChanged = createAction(
  '[Annotations] Adder/Elevation value Changed',
  (value: number, adderOrElevation: string) => ({ value, adderOrElevation })
);

export const setAnnotationsVisibilityByTakeoffId = createAction(
  '[Annotations] Set Visibility By Takeoff Id ',
  (payload: { takeOffIdsByDrawingIds: TakeOffIdsByDrawingId[]; isVisible: boolean }) => payload
);

export const setAnnotationsVisibilityByTakeoffIdSuccess = createAction(
  '[Annotations] Set Visibility By Takeoff Id Success',
  (payload: { takeOffIdsByDrawingIds: TakeOffIdsByDrawingIdAndMultiPageId[]; isVisible: boolean }) => payload
);

export const setAnnotationsVisibilityByTakeoffIdError = createAction(
  '[Annotations] Set Visibility By Takeoff Id Error'
);

export const setAnnotationsVisibilityByGroupIds = createAction(
  '[Annotations] Set Visibility By Group Ids ',
  (payload: { groupIds: string[]; isVisible: boolean }) => payload
);

export const setAnnotationsVisibilityByGroupIdsSuccess = createAction(
  '[Annotations] Set Visibility By Group Ids Success',
  (payload: { groupIds: string[]; isVisible: boolean }) => payload
);

export const setAnnotationsVisibilityByGroupIdsError = createAction('[Annotations] Set Visibility By Group Ids Error');

export const automaticallyAlignDrawings = createAction(
  '[Annotations] Automatic Align Drawings',
  (
    image1Url: string,
    image2Url: string,
    features: number,
    percent: number,
    baseMatrix: string = null,
    rotation: number = 0
  ) => ({ image1Url, image2Url, features, percent, baseMatrix, rotation })
);

export const automaticallyAlignDrawingsSuccess = createAction(
  '[Annotations] Automatic Align Drawings Success',
  (matrix: Array<number>) => ({ matrix })
);

export const automaticallyAlignDrawingsError = createAction('[Annotations] Automatic Align Drawings Error');

export const resetDrawingCompareMatrix = createAction('[Annotations] Reset Drawing Compare Matrix');

export const linkAnnotationGroup = createAction(
  '[Annotations] Link Annotation Group',
  (payload: { groupId: string; takeoffId: string }) => payload
);

export const linkAnnotationSuccess = createAction(
  '[Annotations] Link Annotation Success',
  (estimateLineItemId: string, annotationGroupId: string, itemDescription: string) => ({
    estimateLineItemId,
    annotationGroupId,
    itemDescription,
  })
);

export const unlinkTakeoffs = createAction(
  '[Annotations] Unlink Takeoffs',
  (payload: { unlinkTakeoffIds: UnlinkTakeoffId[] }) => payload
);
export const unlinkTakeoffsSuccess = createAction(
  '[Annotations] Unlink Takeoffs Success',
  (payload: { unlinkTakeoffIds: UnlinkTakeoffId[] }) => payload
);

export const unlinkTakeoffsError = createAction('[Annotations] Unlink Takeoffs Error');

export const updateDescriptionsByTakeoffIds = createAction(
  '[Annotations] Update Descriptions By TakeoffIds',
  (payload: DescriptionByTakeoffIds[]) => ({ payload })
);
export const updateDescriptionsByTakeoffIdsSuccess = createAction(
  '[Annotations] Update Descriptions By TakeoffIds Success',
  (payload: DescriptionByTakeoffIds[]) => ({ payload })
);

export const updateDescriptionsByTakeoffIdsError = createAction(
  '[Annotations] Update Descriptions By TakeoffIds Error'
);

export const updateAnnotationStyles = createAction(
  '[Annotations] Update Annotation Styles',
  props<{
    jobId: string;
    /**
     *  Key: old style id, Value: new style id
     */
    stylesMap: Record<string, string>;
  }>()
);

export const updateAnnotationStylesSuccess = createAction(
  '[Annotations] Update Annotation Styles Success',
  props<{
    updatedAnnotationGroupIds: string[];
    /**
     *  Key: old style id, Value: new style id
     */
    stylesMap: Record<string, string>;
  }>()
);

export const updateAnnotationStylesFailure = createAction('[Annotations] Update Annotation Styles Failure');

export const updateAnnotationProperties = createAction(
  '[Annotations] Update Annotation Properties',
  (payload: AnnotationPropertiesToUpdate) => ({ payload })
);

export const pinAnnotationDetailsPanel = createAction(
  '[Annotations] Change annotation details panel pinned state',
  (isAnnotationDetailsPanelPinned: boolean) => ({ isAnnotationDetailsPanelPinned })
);

export const toggleAnnotationDetailsPanel = createAction(
  '[Annotations] Toggle annotation details panel',
  (showAnnotationDetailsPanel: boolean) => ({ showAnnotationDetailsPanel })
);

export const toggleEstimatingFilters = createAction(
  '[Annotations] Toggle estimation filters',
  (isEstimatingFilteringEnabled: boolean) => ({ isEstimatingFilteringEnabled })
);

export const updateAnnotationFilterCategories = createAction(
  '[Annotations] Update Annotation Filter Categories',
  (annotationGroups: AnnotationGroup[]) => ({ annotationGroups })
);

export const updateFilterTakeoffIds = createAction(
  '[Annotations] Update Filter Takeoff Ids',
  (takeoffIds: string[]) => ({ takeoffIds })
);

export const updateAnnotationBaseFilters = createAction(
  '[Annotations] Update Annotation Base Filters',
  (baseFilters: AnnotationFilterState) => ({ baseFilters })
);

export const manuallyAlignDrawings = createAction(
  '[Annotations] Manual Align Drawings',
  (drawingPoints: Array<{ key: string; value: number }>) => ({ drawingPoints })
);

export const manuallyAlignDrawingsSuccess = createAction(
  '[Annotations] Manual Align Drawings Success',
  (matrix: Array<number>) => ({ matrix })
);

export const manuallyAlignDrawingsError = createAction('[Annotations] Manual Align Drawings Error');

export const getMeasurementReportData = createAction(
  '[Annotations] Get Measurement Report Data',
  (measurementReportRequestObject: MeasurementReportRequest, estimateName: string) => ({
    measurementReportRequestObject,
    estimateName,
  })
);

export const getMeasurementReportDataSuccess = createAction(
  '[Annotations] Get Measurement Report Data Success',
  (filename: string) => ({ filename })
);

export const updateCurrentAdderOrElevationValue = createAction(
  '[Annotations] Update Current Adder and Elevation Value',
  (currentAdderOrElevationValue?: number) => ({ currentAdderOrElevationValue })
);

export const getMeasurementReportDataError = createAction('[Annotations] Measurement Report Data Error');

export const deleteTakeoffSuccess = createAction(
  '[Annotations] Delete Takeoff Success',
  (deletedAnnotationGroupIds: string[]) => ({ deletedAnnotationGroupIds })
);

export const unlinkAnnotationSuccess = createAction(
  '[Annotations] Unlink Annotation Success',
  (payload: { unlinkTakeoffIds: UnlinkTakeoffId[] }) => payload
);

export const deleteAnnotationGroupsByItemIds = createAction(
  '[Annotations] Delete Annotation Groups By Item ids',
  (payload: string[]) => ({ payload })
);

export const deleteAnnotationGroupsByItemIdsSuccess = createAction(
  '[Annotations] Delete Annotation Groups By Item ids Success',
  (payload: string[]) => ({ payload })
);

export const deleteAnnotationGroupsByItemIdsError = createAction(
  '[Annotations] Delete Annotation Groups By Item ids Error'
);

export const setOrderAndSaveAnnotationGroups = createAction(
  '[Annotations] Set Order And Save Annotation Groups',
  (groupIds: string[], orderDirection: OrderDirection) => ({
    groupIds,
    orderDirection,
  })
);

export const promptDeleteLinkedGroupId = createAction(
  '[Annotations] Prompt Delete Linked Group Id',
  (groupId: string) => ({ groupId })
);

export const deleteLinkedGroupCancelled = createAction('[Annotations] Delete Linked Group Cancelled');

export const deleteLinkedGroupConfirmed = createAction(
  '[Annotations] Delete Linked Group Confirmed',
  (annotationGroup: AnnotationGroup) => ({ annotationGroup })
);

const allAnnotationActions = union({
  setCurrentAnnotationGroup,
  resetCurrentAnnotationGroup,
  saveAnnotationGroup,
  annotationsError,
  loadDrawingAnnotations,
  loadDrawingAnnotationsSuccess,
  loadDrawingAnnotationsError,
  deleteAnnotationGroupByEstimateLineItemId,
  deleteAnnotationGroupByEstimateLineItemIdSuccess,
  deleteAnnotationGroupByEstimateLineItemIdError,
  deleteAnnotationGroupById,
  deleteAnnotationGroupByIdSuccess,
  deleteAnnotationGroupByIdError,
  deleteAnnotationGroupsByIds,
  deleteAnnotationGroupsByIdsSuccess,
  deleteAnnotationGroupsByIdsError,
  updateAnnotationGroup,
  updateAnnotationGroupSuccess,
  saveNonTakeoffAnnotations,
  saveNonTakeoffAnnotationsSuccess,
  saveNonTakeoffAnnotationsError,
  setActiveCanvasCommand,
  clearActiveCanvasCommand,
  updateAnnotationScale,
  updateAnnotationScaleSuccess,
  updateAnnotationScaleFailure,
  setSelectedAnnotations,
  annotationJobStyleChanged,
  clearSelectedAnnotations,
  includeInCount,
  includeInLength,
  annotationNoteTextChanged,
  annotationWorkspaceLabelChanged,
  annotationWorkspaceDetailScaleChanged,
  saveAnnotationGroups,
  saveAnnotationGroupsSuccess,
  saveAnnotationGroupsError,
  setPendingAnnotationGroup,
  commitPendingAnnotationGroup,
  commitPendingAnnotationGroupSuccess,
  discardPendingAnnotationGroup,
  splitSaveAnnotationGroups,
  splitSaveAnnotationGroupsSuccess,
  mergeSaveAnnotationGroups,
  mergeSaveAnnotationGroupsSuccess,
  annotationLayerChanged,
  annotationAdderElevationValueChanged,
  setAnnotationsVisibilityByTakeoffId,
  setAnnotationsVisibilityByTakeoffIdSuccess,
  setAnnotationsVisibilityByTakeoffIdError,
  setAnnotationsVisibilityByGroupIds,
  setAnnotationsVisibilityByGroupIdsSuccess,
  setAnnotationsVisibilityByGroupIdsError,
  manuallyAlignDrawings,
  manuallyAlignDrawingsSuccess,
  manuallyAlignDrawingsError,
  resetDrawingCompareMatrix,
  automaticallyAlignDrawings,
  automaticallyAlignDrawingsSuccess,
  automaticallyAlignDrawingsError,
  linkAnnotationGroup,
  linkAnnotationSuccess,
  unlinkTakeoffs,
  unlinkTakeoffsSuccess,
  unlinkTakeoffsError,
  saveLinkedViewAnnotations,
  saveLinkedViewAnnotationsSuccess,
  saveLinkedViewAnnotationsError,
  deleteLinkedViewAnnotations,
  deleteLinkedViewAnnotationsSuccess,
  deleteLinkedViewAnnotationsError,
  updateDescriptionsByTakeoffIds,
  updateDescriptionsByTakeoffIdsSuccess,
  updateDescriptionsByTakeoffIdsError,
  updateAnnotationStyles,
  updateAnnotationStylesSuccess,
  updateAnnotationStylesFailure,
  pinAnnotationDetailsPanel,
  toggleAnnotationDetailsPanel,
  updateLinkedViewAnnotationSuccess,
  updateLinkedViewAnnotation,
  updateLinkedViewAnnotationError,
  toggleEstimatingFilters,
  updateAnnotationFilterCategories,
  updateFilterTakeoffIds,
  updateAnnotationBaseFilters,
  getMeasurementReportData,
  getMeasurementReportDataSuccess,
  getMeasurementReportDataError,
  updateCurrentAdderOrElevationValue,
  deleteTakeoffSuccess,
  unlinkAnnotationSuccess,
  deleteAnnotationGroupsByItemIds,
  deleteAnnotationGroupsByItemIdsSuccess,
  deleteAnnotationGroupsByItemIdsError,
  promptDeleteLinkedGroupId,
  deleteLinkedGroupCancelled,
  deleteLinkedGroupConfirmed,
});

export type AnnotationActionsUnion = typeof allAnnotationActions;
