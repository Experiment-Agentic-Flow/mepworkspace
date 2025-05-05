import { createFeatureSelector } from '@ngrx/store';
import { UPLOADS_FEATURE_KEY, UploadsState } from './uploads.reducer';

// Lookup the 'Uploads' feature state managed by NgRx
export const getUploadsState = createFeatureSelector<UploadsState>(UPLOADS_FEATURE_KEY);

export const uploadsQuery = {};
