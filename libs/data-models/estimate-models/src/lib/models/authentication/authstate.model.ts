import { SessionToken } from "./sessionToken.model";
import { McaaAuthDetails } from "./mcaa-auth-details.model";


export const AUTH_FEATURE_KEY = 'auth';

export interface AuthState {
  token: SessionToken | null;
  accessToken: string;
  accessTokenExpiration: Date | null;
  authenticated: boolean;
  sessionAcquired: boolean;
  mcaaAuthDetails: McaaAuthDetails | null;
}

export const authInitialState: AuthState = {
  accessToken: null,
  accessTokenExpiration: null,
  token: null,
  authenticated: false,
  sessionAcquired: false,
  mcaaAuthDetails: {
    mcaaToken: undefined,
    mcaaLinkDate: undefined,
    mcaaTokenExpired: undefined
  }
};