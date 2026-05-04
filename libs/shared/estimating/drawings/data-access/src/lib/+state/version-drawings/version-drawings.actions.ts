import { VersionDrawingRequest } from "@hcworkspace/shared/estimating/drawings/model";
import { createAction, props } from "@ngrx/store";

//A single request was completed successfully
export const orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully = createAction(
    '[Version Drawings] Orchestrate Copy To New Drawing Request Completed Successfully',
    props<{ correlationId: string }>()
);

//An error returned from a single request
export const orchestrateCopyAnnotationsToNewDrawingRequestError = createAction(
    '[Version Drawings] Orchestrate Copy Annotations To New Drawing Request Error',
    props<{ correlationId: string }>()
);

//An error sending a batch of requests to the server
export const orchestrateCopyAnnotationsToNewDrawingsError = createAction(
    '[Version Drawings] Orchestrate Copy Annotations To New Drawings Error'
);

//A batch of requests was initiated
export const orchestrateCopyAnnotationsToNewDrawing = createAction(
    '[Version Drawings] Orchestrate Copy Annotations To New Drawings',
    props<{ versionDrawingRequests: VersionDrawingRequest[] }>()
);

//A batch of requests was sent succesfully to the server
export const orchestrateCopyAnnotationsToNewDrawingsStarted = createAction(
    '[Version Drawings] Orchestrate Copy Annotations To New Drawings Started',
    props<{ versionDrawingRequests: VersionDrawingRequest[] }>()
);

//A batch of requests was sent succesfully to the server
export const orchestrateCopyAnnotationsToNewDrawingsCompleted = createAction(
    '[Version Drawings] Orchestrate Copy Annotations To New Drawings Completed'
);

export const orchestrateCopyAnnotationsCancelRequested = createAction(
    '[Version Drawings] Orchestrate Copy Annotations Cancel Requested',
    props<{ correlationIds: string[], estimateId: string }>()
);

export const orchestrateCopyAnnotationsCancelSuccess = createAction(
  '[Version Drawings] Orchestrate Copy Annotations Cancel Success',
  props<{ correlationId?: string }>()
);

export const orchestrateCopyAnnotationsCancelStarted = createAction(
    '[Version Drawings] Orchestrate Copy Annotations Cancel Started',
    props<{ correlationIds?: string[] }>()
  );

  export const orchestrateCopyAnnotationsCancelError = createAction(
    '[Version Drawings] Orchestrate Copy Annotations Cancel Error'
  );

export const orchestrateCopyAnnotationsCancelFailed = createAction(
  '[Version Drawings] Orchestrate Copy Annotations Cancel Failed',
  props<{ correlationId: string  }>()
);

export const restoreDrawingVersion = createAction(
  '[Version Drawings] Restore Drawing Version',
  props<{ drawingTobeRestoredId: string; currentDrawingId: string }>()
);

export const restoreDrawingVersionStarted = createAction(
 '[Version Drawings] Restore Drawing Version Started',
);

export const restoreDrawingVersionSuccess = createAction(
  '[Version Drawings] Restore Drawing Version Success'
);

export const restoreDrawingVersionFailed = createAction(
  '[Version Drawings] Restore Drawing Version Failed',
  props<{ correlationId: string, description: string, errorMessage: string }>()
);


