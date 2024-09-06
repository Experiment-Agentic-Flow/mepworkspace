import { TransformMatrix, VersionDrawingRequest } from "@hcworkspace/shared/estimating/drawings/model";
import { createAction, props } from "@ngrx/store";

export const orchestrateCopyAnnotationsToNewDrawingSuccess = createAction(
    '[Version Drawings] Orchestrate Copy Annotations Success',
    props<{ correlationId: string }>()
);
  
export const orchestrateCopyAnnotationsToNewDrawingError = createAction(
    '[Version Drawings] Orchestrate Copy Annotations Error'
);

export const orchestrateCopyAnnotationsToNewDrawing = createAction(
    '[Version Drawings] Orchestrate Copy Annotations',
    props<{ originalDrawingId: string; revisedDrawingId: string; matrix: TransformMatrix }>()
);

export const orchestrateCopyAnnotationsToNewDrawingStarted = createAction(
    '[Version Drawings] Orchestrate Copy Annotations Started',
    props<{ versionDrawingRequest: VersionDrawingRequest }>()
);

