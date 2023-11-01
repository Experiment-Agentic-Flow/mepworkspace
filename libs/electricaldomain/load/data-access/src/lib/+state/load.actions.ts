import { createAction, props } from '@ngrx/store';
import { LoadEntity } from './load.models';
import { ApplyResponse, Phase } from '../../../../../common/data-access/src/lib/common.models';

// export const initLoad = createAction('[Load Page] Init');
export const getLoadOptions = createAction('[Get Load Options]', props<{projectId: string, loadId: string}>());
export const getLoadOptionsSuccess = createAction('[Load/API] Load Load Success', props<{ projectId: string, loadId: string, load: LoadEntity}>());
export const getLoadOptionsFailure = createAction('[Load/API] Load Load Failure', props<{ error: any }>());
