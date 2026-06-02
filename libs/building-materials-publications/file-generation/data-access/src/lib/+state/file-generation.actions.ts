import {
  CreateExportError,
  CreateExportResponse,
  Export,
  ExportParameters,
  FieldSet,
  FileGenerationEntity,
  Format,
  Manufacturer,
  MergeExportResponse,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { createAction, props } from '@ngrx/store';
import { FileGenerationState } from './file-generation.reducer';

export const fileGenerationInit = createAction('[FileGeneration Page] Init');

export const updateFileGenerationState = createAction(
  '[FileGeneration Page] Update State',
  props<{ restoredState: FileGenerationState }>()
);
export const resetState = createAction('[FileGeneration Page] Reset State');

export const loadFileGenerationSuccess = createAction(
  '[FileGeneration Page] Load FileGeneration Success',
  props<{ fileGeneration: FileGenerationEntity[] }>()
);
export const loadFileGenerationFailure = createAction(
  '[FileGeneration Page] Load FileGeneration Failure',
  props<{ error: string }>()
);

export const loadExports = createAction('[FileGeneration Page] Load Exports');
export const loadExportsSuccess = createAction(
  '[FileGeneration Page] Load Exports Success',
  props<{ exports: Export[] }>()
);
export const loadExportsFailure = createAction(
  '[FileGeneration Page] Load Exports Failure',
  props<{ error: string }>()
);

export const loadExport = createAction('[FileGeneration Page] Load Export', props<{ exportId: string }>());
export const loadExportSuccess = createAction('[FileGeneration Page] Load Export Success', props<{ export: Export }>());
export const loadExportFailure = createAction('[FileGeneration Page] Load Export Failure', props<{ error: string }>());

export const createExport = createAction(
  '[FileGeneration Page] Create Export',
  props<{ exportData: ExportParameters }>()
);
export const createExportSuccess = createAction(
  '[FileGeneration Page] Create Export Success',
  props<{ response: CreateExportResponse }>()
);
export const createExportFailure = createAction(
  '[FileGeneration Page] Create Export Failure',
  props<{ error: CreateExportError }>()
);

export const resetCreateExportError = createAction('[FileGeneration Page] Reset Create Export Error');

export const deleteExport = createAction('[FileGeneration Page] Delete Export', props<{ exportId: string }>());
export const deleteExportSuccess = createAction(
  '[FileGeneration Page] Delete Export Success',
  props<{ exportId: string }>()
);
export const deleteExportFailure = createAction(
  '[FileGeneration Page] Delete Export Failure',
  props<{ error: string }>()
);

export const downloadFile = createAction(
  '[FileGeneration Page] Download File',
  props<{ exportId: string; fileName: string }>()
);
export const downloadFileSuccess = createAction('[FileGeneration Page] Download File Success');
export const downloadFileFailure = createAction(
  '[FileGeneration Page] Download File Failure',
  props<{ error: string }>()
);

export const mergeExport = createAction('[FileGeneration Page] Merge Export', props<{ exportId: string }>());
export const mergeExportSuccess = createAction(
  '[FileGeneration Page] Merge Export Success',
  props<{ response: MergeExportResponse }>()
);
export const mergeExportFailure = createAction(
  '[FileGeneration Page] Merge Export Failure',
  props<{ error: string }>()
);

export const loadPublicationTypes = createAction('[FileGeneration Page] Load Publication Types');
export const loadPublicationTypesSuccess = createAction(
  '[FileGeneration Page] Load Publication Types Success',
  props<{ publicationTypes: PublicationType[] }>()
);
export const loadPublicationTypesFailure = createAction(
  '[FileGeneration Page] Load Publication Types Failure',
  props<{ error: string }>()
);

export const loadManufacturers = createAction(
  '[FileGeneration Page] Load Manufacturers',
  props<{ publicationKey: number }>()
);
export const loadManufacturersSuccess = createAction(
  '[FileGeneration Page] Load Manufacturers Success',
  props<{ manufacturers: Manufacturer[] }>()
);
export const loadManufacturersFailure = createAction(
  '[FileGeneration Page] Load Manufacturers Failure',
  props<{ error: string }>()
);

export const loadFormats = createAction('[FileGeneration Page] Load Formats');
export const loadFormatsSuccess = createAction(
  '[FileGeneration Page] Load Formats Success',
  props<{ formats: Format[] }>()
);
export const loadFormatsFailure = createAction(
  '[FileGeneration Page] Load Formats Failure',
  props<{ error: string }>()
);

export const loadFieldSets = createAction('[FileGeneration Page] Load FieldSets');
export const loadFieldSetsSuccess = createAction(
  '[FileGeneration Page] Load FieldSets Success',
  props<{ fieldSets: FieldSet[] }>()
);
export const loadFieldSetsFailure = createAction(
  '[FileGeneration Page] Load FieldSets Failure',
  props<{ error: string }>()
);

export const stopExportPolling = createAction('[FileGeneration Page] Stop Export Polling');
