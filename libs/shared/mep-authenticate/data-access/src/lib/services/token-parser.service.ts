import { Injectable } from '@angular/core';
import jwt_decode from 'jwt-decode';
import { AuthorizationClaims } from '../models/authorization-claims.model';
import { SessionResponse } from '../models/session-response.model';
import { SessionToken } from '../models/session-token.model';

@Injectable({
  providedIn: 'root',
})
export class TokenParserService {
  constructor() {}

  decodeJwtClaims(jwt: string): AuthorizationClaims {
    return jwt_decode<AuthorizationClaims>(jwt);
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
      uuid,
      name,
      email,
      roles,
      jwt,
    };
  }
}
