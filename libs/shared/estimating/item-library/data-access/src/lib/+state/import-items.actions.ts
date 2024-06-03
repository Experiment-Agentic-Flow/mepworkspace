import { createAction, props } from '@ngrx/store';
import { UploadFile } from '../models/upload-file.model';

export const fileSelected = createAction('[ImportItems] File Selected', props<{ id: string; file: File }>());

export const fileUploadCancelled = createAction('[ImportItems] File Upload Cancelled', props<{ file: UploadFile }>());

export const uploadFile = createAction('[ImportItems] Upload File');

export const uploadFileInProgress = createAction('[ImportItems] Upload File In Progress', props<{ progressValue: string; }>());

export const uploadFileCompleted = createAction('[ImportItems] Upload File Completed');
