import { SessionToken } from "./sessionToken.model";

export const AUTH_FEATURE_KEY = 'auth';

export interface AuthState {
  token: SessionToken | null; 
  authenticated: boolean;
  sessionAcquired: boolean;
}

export const authInitialState: AuthState = { 
  token: null,
  authenticated: false,
  sessionAcquired: false
};