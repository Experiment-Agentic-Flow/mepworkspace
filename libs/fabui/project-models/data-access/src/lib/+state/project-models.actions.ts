import { createAction, props } from '@ngrx/store';
import {
  IIngestModelRequest,
  IIngestModelResponse,
  IModel,
  ISnapshotModelRequest,
  ISnapshotModelResponse,
  PaginationMetadata,
  SearchModelsRequest,
} from '@hcworkspace/fabui/project-models/models';

// --- Search ------------------------------------------------------------------

export const searchModels = createAction(
  '[FabProjectModels] Search Models',
  props<{ request: SearchModelsRequest; apiMessagesContext?: string }>()
);
export const searchModelsSuccess = createAction(
  '[FabProjectModels] Search Models Success',
  props<{ models: IModel[]; pagination: PaginationMetadata }>()
);
export const searchModelsFailure = createAction(
  '[FabProjectModels] Search Models Failure',
  props<{ error: string }>()
);

export const searchModelsByProject = createAction(
  '[FabProjectModels] Search Models By Project',
  props<{ projectId: string; request: SearchModelsRequest; apiMessagesContext?: string }>()
);
export const searchModelsByProjectSuccess = createAction(
  '[FabProjectModels] Search Models By Project Success',
  props<{ models: IModel[]; pagination: PaginationMetadata }>()
);
export const searchModelsByProjectFailure = createAction(
  '[FabProjectModels] Search Models By Project Failure',
  props<{ error: string }>()
);

// --- Snapshot ----------------------------------------------------------------

export const snapshotModel = createAction(
  '[FabProjectModels] Snapshot Model',
  props<{ request: ISnapshotModelRequest; apiMessagesContext?: string }>()
);
export const snapshotModelSuccess = createAction(
  '[FabProjectModels] Snapshot Model Success',
  props<{ response: ISnapshotModelResponse }>()
);
export const snapshotModelFailure = createAction(
  '[FabProjectModels] Snapshot Model Failure',
  props<{ error: string }>()
);

// --- Ingest ------------------------------------------------------------------

export const ingestModel = createAction(
  '[FabProjectModels] Ingest Model',
  props<{ request: IIngestModelRequest; apiMessagesContext?: string }>()
);
export const ingestModelSuccess = createAction(
  '[FabProjectModels] Ingest Model Success',
  props<{ response: IIngestModelResponse }>()
);
export const ingestModelFailure = createAction(
  '[FabProjectModels] Ingest Model Failure',
  props<{ error: string }>()
);

// --- Lifecycle ---------------------------------------------------------------

export const resetProjectModelsMutationState = createAction(
  '[FabProjectModels] Reset Mutation State'
);
