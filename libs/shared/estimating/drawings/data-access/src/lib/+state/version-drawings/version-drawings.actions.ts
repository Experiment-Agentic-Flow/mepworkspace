import { TransformMatrix, VersionDrawingRequest } from "@hcworkspace/shared/estimating/drawings/model";
import { createAction, props } from "@ngrx/store";

export const orchestrateCopyAnnotationsToNewDrawingSuccess = createAction(
    '[Drawings] [Drawings] Orchestrate Copy Annotations Success',
    props<{ correlationId: string }>()
);
  
export const orchestrateCopyAnnotationsToNewDrawingError = createAction(
    '[Drawings] [Drawings] Orchestrate Copy Annotations Error'
);

export const orchestrateCopyAnnotationsToNewDrawing = createAction(
    '[Drawings] Orchestrate Copy Annotations',
    props<{ originalDrawingId: string; revisedDrawingId: string; matrix: TransformMatrix }>()
);

export const orchestrateCopyAnnotationsToNewDrawingStarted = createAction(
    '[Drawings] Orchestrate Copy Annotations',
    props<{ versionDrawingRequest: VersionDrawingRequest }>()
);

