import { createAction, props } from '@ngrx/store';

export const setAssetManager = createAction('[Assemblies] SetAssetManager', props<{ environment: string, accessToken: string, idToken: string }>());
export const setAssetManagerSuccess = createAction('[Assemblies] SetAssetManagerSuccess', props<{ isConfigured: boolean }>());

