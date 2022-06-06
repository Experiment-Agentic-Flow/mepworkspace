import { createAction, props } from '@ngrx/store';

export const setAssetManager = createAction('[Assemblies] SetAssetManager', props<{accessToken: string, idToken: string }>());
export const setAssetManagerSuccess = createAction('[Assemblies] SetAssetManagerSuccess', props<{ isConfigured: boolean }>());

