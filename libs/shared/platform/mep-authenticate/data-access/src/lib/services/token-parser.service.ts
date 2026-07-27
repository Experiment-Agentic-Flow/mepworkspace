import { Injectable } from '@angular/core';
import jwt_decode, { JwtDecodeOptions } from 'jwt-decode';
import { AuthorizationClaims } from '../models/authorization-claims.model';
import { SessionResponse } from '../models/session-response.model';
import { SessionToken } from '../models/session-token.model';

export interface MepJwtDecode {
  jwt_decode: <T = unknown>(token: string, options?: JwtDecodeOptions) => T;
}

@Injectable({
  providedIn: 'root',
})
export class TokenParserService {
  mepJwtDecode: MepJwtDecode = { jwt_decode };

  decodeJwtClaims(jwt: string): AuthorizationClaims {
    return this.mepJwtDecode.jwt_decode<AuthorizationClaims>(jwt);
  }

  buildSessionToken(session: SessionResponse): SessionToken {
    const jwt = session.token;
    const claims = this.decodeJwtClaims(jwt);

    const uuid = claims.sub;
    const name = `${claims.given_name} ${claims.family_name}`;
    const email = claims.email;
    const roles = Array.isArray(claims.role) ? claims.role : [];

    return {
      expires: session.expires,
      accessToken: session.accessToken,
      licenseId: claims.mep_license_id,
      customerId: claims.CustomerId,
      uuid,
      name,
      email,
      roles,
      jwt,
    };
  }
}
