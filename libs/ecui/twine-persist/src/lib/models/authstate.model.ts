import { SessionToken } from "./sessionToken.model";

export interface AuthState {
  token: SessionToken | null;
  accessToken: string;
  accessTokenExpiration: Date | null;
  authenticated: boolean;
  sessionAcquired: boolean;
}

export const authInitialState: AuthState = {
  accessToken: null,
  accessTokenExpiration: null,
  token: null,
  authenticated: false,
  sessionAcquired: false,
};
