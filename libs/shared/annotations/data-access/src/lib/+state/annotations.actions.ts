import { createAction, union } from '@ngrx/store';
import { AnnotationGroup, Annotation } from '@hcworkspace/shared/annotations/model';
import { CanvasCommand, Scale } from '@hcworkspace/data-models/estimate-models';

export const createAnnotationGroup = createAction(
  '[Annotations] Create AnnotationGroup',
  (payload: any) => ({payload})
);

export const updateCurrentAnnotationGroup = createAction(
    '[Annotations] Update Current AnnotationGroup',
    (payload: Partial<AnnotationGroup>) => ({payload})
);

export const loadAnnotationsTemplate = createAction(
  '[Annotations] Load Annotation Templates'
);

export const loadAnnotationsTemplateSuccess = createAction(
  '[Annotations] Load Annotation Templates Success',
  (payload: Annotation) => ({payload})
);

export const loadAnnotationsTemplateError = createAction(
  '[Annotations] Load Annotation Templates Error',
  (payload: any) => ({payload})
);

export const cancelTakeoff = createAction(
    '[Annotations] Cancel Takeoff'
);

export const resetCurrentTakeoff = createAction(
     '[Annotations] Reset Current Takeoff'
);

export const saveAnnotationGroup = createAction(
  '[Annotations] Save Annotations'
);

export const saveAnnotationGroupSuccess = createAction(
  '[Annotations] Save Annotations Group Success',
  (payload: AnnotationGroup) => ({payload})
);

export const saveNonTakeoffAnnotations = createAction(
  '[Annotations] Save Non-Takeoff Annotations',
  (payload: AnnotationGroup) => ({payload})
)

export const saveNonTakeoffAnnotationsSuccess = createAction(
  '[Annotations] Save Non-Takeoff Annotations Success',
  (payload: AnnotationGroup) => ({payload})
)

export const saveNonTakeoffAnnotationsError = createAction(
  '[Annotations] Save Non-Takeoff Annotations Error'
)

export const annotationsError = createAction(
  '[Annotations] Annotations Error'
);

export const loadDrawingAnnotations = createAction(
  '[Annotations] Load Drawing Annotations',
  (payload: string) => ({payload})
);

export const loadDrawingAnnotationsSuccess = createAction(
  '[Annotations] Load Drawing Annotations Success',
  (payload: AnnotationGroup[]) => ({payload})
);

export const loadDrawingAnnotationsError = createAction(
  '[Annotations] Load Drawing Annotations Error'
);

export const deleteAnnotationGroupByEstimateLineItemId = createAction(
  '[Annotations] Delete Annotation Group By Estimate Line Item',
  (payload: string) => ({payload})
)

export const deleteAnnotationGroupByEstimateLineItemIdSuccess = createAction(
  '[Annotations] Delete Annotation Group By Estimate Line Item Success',
  (payload: string) => ({payload})
)

export const deleteAnnotationGroupByEstimateLineItemIdError = createAction(
  '[Annotations] Delete Annotation Group By Estimate Line Item Error'
)

export const deleteAnnotationGroupById = createAction(
  '[Annotations] Delete Annotation Group By id',
  (payload: string) => ({payload})
)

export const deleteAnnotationGroupByIdSuccess = createAction(
  '[Annotations] Delete Annotation Group By id Success',
  (payload: string) => ({payload})
)

export const deleteAnnotationGroupByIdError = createAction(
  '[Annotations] Delete Annotation Group By id Error'
)

export const updateAnnotationGroup = createAction(
  '[Annotations] Update AnnotationGroup',
  (payload: AnnotationGroup) => ({payload})
);

export const updateAnnotationGroupSuccess = createAction(
  '[Annotations] Update Annotation Group Success',
  (payload: AnnotationGroup) => ({payload})
);

export const toggleCanvasRefresh = createAction(
  '[Annotations] Toggle Canvas Refresh',
  (payload: boolean) => ({payload})
)

export const setActiveCanvasCommand = createAction(
  '[Annotations] Set Active Canvas Command',
  (payload: CanvasCommand) => ({payload})
);

export const clearActiveCanvasCommand = createAction(
  '[Annotations] Clear Active Canvas Command'
);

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

export const setSelectedAnnotation = createAction(
  '[Annotations] Set Selected Annotation',
  (annotationGroupId: string) => ({ annotationGroupId })
);

export const clearSelectedAnnotation = createAction(
  '[Annotations] Clear Selected Annotation'
);

export const annotationStyleChanged = createAction(
    '[Annotations] Style Changed',
    (selectedStyleId: string) => ({ selectedStyleId })
);

export const setSelectedAnnotationId = createAction(
  '[Annotations] Set Selected Annotation Id',
  (annotationId: string) => ({ annotationId })
);

export const clearSelectedAnnotationId = createAction(
  '[Annotations] Clear Selected Annotation Id'
);

export const setSelectedCountAnnotations = createAction(
  '[Annotations] Set Selected Count Annotations',
  (annotations: Annotation[]) => ({ annotations })
);

export const clearSelectedCountAnnotations = createAction(
  '[Annotations] Clear Selected Count Annotations'
);

export const includeInCount = createAction(
  '[Annotations] Include In Count',
  (counted: boolean) => ({ counted })
  );
  
export const annotationWorkspaceLabelChanged = createAction(
  '[Annotations] Workspace label Changed',
  (label: string) => ({ label })
);

export const annotationWorkspaceDetailScaleChanged = createAction(
  '[Annotations] Workspace detail scale Changed',
  (detailScale: Scale) => ({ detailScale })
);
export const annotationNoteTextChanged = createAction(
  '[Annotations] Note text Changed',
  (text: string) => ({ text })
);

export const splitAnnotations = createAction(
  '[Annotations] Split Annotations',
  (payload: AnnotationGroup[]) => ({payload})
)

export const splitAnnotationsSuccess = createAction(
  '[Annotations] Split Annotations Success',
  (payload: AnnotationGroup[]) => ({payload})
)

export const splitAnnotationsError = createAction(
  '[Annotations] Split Annotations Error'
)

export const annotationLayerChanged = createAction(
  '[Annotations] Layers Changed',
  (selectedLayerId: string) => ({ selectedLayerId })
);

export const assignIsoLength = createAction(
  '[Annotations] Assign ISO length for annotation',
  (groupId: string, length: number) => ({ groupId, length })
);

export const isIsometric = createAction(
  '[Annotations] set isIsometric',
  (isIsometric: boolean) => ({ isIsometric })
)

const allAnnotationActions = union({
  createAnnotationGroup,
  updateCurrentAnnotationGroup,
  loadAnnotationsTemplate,
  loadAnnotationsTemplateSuccess,
  loadAnnotationsTemplateError,
  cancelTakeoff,
  resetCurrentTakeoff,
  saveAnnotationGroup,
  saveAnnotationGroupSuccess,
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
  updateAnnotationGroup,
  updateAnnotationGroupSuccess,
  saveNonTakeoffAnnotations,
  saveNonTakeoffAnnotationsSuccess,
  saveNonTakeoffAnnotationsError,
  toggleCanvasRefresh,
  setActiveCanvasCommand,
  clearActiveCanvasCommand,
  updateAnnotationScale,
  updateAnnotationScaleSuccess,
  updateAnnotationScaleFailure,
  setSelectedAnnotation,
  clearSelectedAnnotation,
  annotationStyleChanged,
  setSelectedAnnotationId,
  clearSelectedAnnotationId,
  setSelectedCountAnnotations,
  clearSelectedCountAnnotations,
  includeInCount,
  annotationNoteTextChanged,
  annotationWorkspaceLabelChanged,
  annotationWorkspaceDetailScaleChanged,
  splitAnnotations,
  splitAnnotationsSuccess,
  splitAnnotationsError,
  annotationLayerChanged,
  assignIsoLength,
  isIsometric
});

export type AnnotationActionsUnion = typeof allAnnotationActions;
