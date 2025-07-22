import { createAction, props } from '@ngrx/store';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { AssemblyDto } from '../../models/assembly';

export enum AssembliesActionTypes {
  LoadAssemblies = '[Assemblies] Load Assemblies',
  LoadAssembliesSuccess = '[Assemblies] Load Assemblies Success',
  LoadAssembliesFailure = '[Assemblies] Load Assemblies Failure',

  LoadAssembliesByLibraryId = '[Assemblies] Load Assemblies By LibraryId',
  LoadAssembliesByLibraryIdSuccess = '[Assemblies] Load Assemblies By LibraryId Success',
  LoadAssembliesByLibraryIdFailure = '[Assemblies] Load Assemblies By LibraryId Failure',

  AddAssembly = '[Assemblies] Add Assembly',
  AddAssemblySuccess = '[Assemblies] Add Assembly Success',
  AddAssemblyFailure = '[Assemblies] Add Assembly Failure',
  UpdateAssembly = '[Assemblies] Update Assembly',
  UpdateAssemblySuccess = '[Assemblies] Update Assembly Success',
  UpdateAssemblyFailure = '[Assemblies] Update Assembly Failure',

  ClearAssembly = '[Assemblies] Clear Assembly',
  DeleteAssembly = '[Assemblies] Delete Assembly',
  DeleteAssemblySuccess = '[Assemblies] Delete Assembly Success',
  DeleteAssemblyFailure = '[Assemblies] Delete Assembly Failure',
  ClearDeletedAssembly = '[Assemblies] Clear Deleted Assembly',

  UploadImage = '[Assemblies] Upload Image',
  UploadImageSuccess = '[Assemblies] Upload Image Success',
  UploadImageFailure = '[Assemblies] Upload Image Failure',

  DownloadImage = '[Assemblies] Download Image',
  DownloadImageSuccess = '[Assemblies] Download Image Success',
  DownloadImageFailure = '[Assemblies] Download Image Failure',

  DeleteImage = '[Assemblies] Delete Image',
  DeleteImageSuccess = '[Assemblies] Delete Image Success',
  DeleteImageFailure = '[Assemblies] Delete Image Failure',
  ClearAssemblyError = '[Assemblies] Clear Assembly Error'
}

export const loadAssemblies = createAction(AssembliesActionTypes.LoadAssemblies);

export const loadAssembliesSuccess = createAction(
  AssembliesActionTypes.LoadAssembliesSuccess,
  props<{ payload: AssemblyDto[] }>()
);

export const loadAssembliesFailure = createAction(AssembliesActionTypes.LoadAssembliesFailure, props<{ error: any }>());

export const loadAssembliesByLibraryId = createAction(
  AssembliesActionTypes.LoadAssembliesByLibraryId,
  props<{ payload: string }>()
);

export const loadAssembliesByLibraryIdSuccess = createAction(
  AssembliesActionTypes.LoadAssembliesByLibraryIdSuccess,
  props<{ payload: AssemblyDto[] }>()
);

export const loadAssembliesByLibraryIdFailure = createAction(
  AssembliesActionTypes.LoadAssembliesByLibraryIdFailure,
  props<{ error: any }>()
);

export const addAssembly = createAction(AssembliesActionTypes.AddAssembly, props<{ payload: AssemblyDto }>());

export const addAssemblySuccess = createAction(
  AssembliesActionTypes.AddAssemblySuccess,
  props<{ payload: AssemblyDto }>()
);

export const addAssemblyFailure = createAction(AssembliesActionTypes.AddAssemblyFailure, props<{ error: any }>());

export const updateAssembly = createAction(
  AssembliesActionTypes.UpdateAssembly,
  props<{ id: string; patch: JsonPatch }>()
);

export const updateAssemblySuccess = createAction(
  AssembliesActionTypes.UpdateAssemblySuccess,
  props<{ payload: AssemblyDto }>()
);

export const updateAssemblyFailure = createAction(AssembliesActionTypes.UpdateAssemblyFailure, props<{ error: any }>());

export const clearAssembly = createAction(AssembliesActionTypes.ClearAssembly);

export const deleteAssembly = createAction(AssembliesActionTypes.DeleteAssembly, props<{ payload: string }>());

export const deleteAssemblySuccess = createAction(
  AssembliesActionTypes.DeleteAssemblySuccess,
  props<{ payload: string }>()
);

export const deleteAssemblyFailure = createAction(AssembliesActionTypes.DeleteAssemblyFailure, props<{ error: any }>());

export const clearDeletedAssembly = createAction(AssembliesActionTypes.ClearAssembly);
export const clearAssemblyError = createAction(AssembliesActionTypes.ClearAssemblyError)
export const uploadImage = createAction(AssembliesActionTypes.UploadImage, props<{ payload: FormData }>());

export const uploadImageSuccess = createAction(
  AssembliesActionTypes.UploadImageSuccess,
  props<{ payload: string }>()
);

export const uploadImageFailure = createAction(
  AssembliesActionTypes.UploadImageFailure,
  props<{ error: any }>()
);

export const downloadImage = createAction(AssembliesActionTypes.DownloadImage, props<{ payload: string }>());

export const downloadImageSuccess = createAction(
  AssembliesActionTypes.DownloadImageSuccess,
  props<{ payload: ArrayBuffer }>()
);

export const downloadImageFailure = createAction(AssembliesActionTypes.DownloadImageFailure, props<{ error: any }>());

export const deleteImage = createAction(AssembliesActionTypes.DeleteImage, props<{ payload: FormData }>());

export const deleteImageSuccess = createAction(
  AssembliesActionTypes.DeleteImageSuccess,
  props<{ payload: boolean }>()
);

export const deleteImageFailure = createAction(AssembliesActionTypes.DeleteImageFailure, props<{ error: any }>());

export function showAISchedulesPreviewPanel() {
  throw new Error('Function not implemented.');
}
