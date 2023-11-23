import { createAction } from '@ngrx/store';

export const splitPrimaryDrawing = createAction('[Split Primary Drawing] Split Primary Drawing');

export const combinePrimaryDrawing = createAction('[Split Primary Drawing] Combine Primary Drawing');

export const setIsPrimaryDrawingDetached = createAction('[Split Primary Drawing] Set Is Primary Drawing Detached');

export const showSnackbarForLinkAnnotation = createAction('[Split Primary Drawing] Show Snackbar For Link Annotation');
