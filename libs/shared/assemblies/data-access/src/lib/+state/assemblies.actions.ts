import { createAction, props } from '@ngrx/store';

export const setAssetManager = createAction('[Assemblies] SetAssetManager', props<{ isConfigured: boolean }>());
