import { SessionToken } from '@hcworkspace/shared/mep-authenticate/data-access';
import { createAction, props } from '@ngrx/store';

export const logoutStart = createAction('[Logout] Logout Start')

export const logoutSuccess = createAction('[Logout] Logout Success', props<{ payload: SessionToken }>())


