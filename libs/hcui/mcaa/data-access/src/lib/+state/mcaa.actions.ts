import { createAction, union } from '@ngrx/store';
import { McaaAuthDetails } from '../models/mcaa-auth-details.model';

export const authenticateMcaaToken = createAction(
  '[MCAA] AUTHENTICATE_MCAA_TOKEN',
  (payload: { mcaaAuthDetails: McaaAuthDetails, isAtLogonCheck: boolean, existingMcaaAuthDetails: McaaAuthDetails }) => ({ payload })
);

export const saveMcaaDetails = createAction(
  '[MCAA] SAVE_MCAA_DETAILS',
  (payload: McaaAuthDetails) => ({ payload })
);

export const expireMcaaToken = createAction(
  '[MCAA] EXPIRE_MCAA_TOKEN',
  (payload: McaaAuthDetails) => ({ payload })
);

export const failedMcaaAuthentication = createAction(
  '[MCAA] FAILED_MCAA_AUTHENTICATION'
);

export const clearMcaaToken = createAction(
  '[MCAA] CLEAR_MCAA_TOKEN'
);

const mcaaActions = union({
  authenticateMcaaToken,
  saveMcaaDetails,
  expireMcaaToken,
  failedMcaaAuthentication,
  clearMcaaToken
});

export type mcaaActionsUnion = typeof mcaaActions;
