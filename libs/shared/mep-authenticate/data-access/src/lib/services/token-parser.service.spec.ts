import { TestBed } from '@angular/core/testing';

import * as jwt_decode_module from 'jwt-decode';
import { AuthorizationClaims } from '../models/authorization-claims.model';
import { SessionResponse } from '../models/session-response.model';
import { SessionToken } from '../models/session-token.model';

import { TokenParserService } from './token-parser.service';

describe('TokenParserService', () => {
  let service: TokenParserService;

  let jwt_decode: jasmine.Spy<typeof jwt_decode_module.default>;

  beforeEach(() => {
    jwt_decode = spyOn(jwt_decode_module, 'default');

    service = TestBed.inject(TokenParserService);
  });

  describe('decodeJwtClaims', () => {
    it('should decode jwt', () => {
      const jwt = 'iamnotreallyajwt';
      const claims = { email: 'mona@louvre' } as AuthorizationClaims;
      jwt_decode.and.returnValue(claims);

      const result = service.decodeJwtClaims(jwt);

      expect(jwt_decode).toHaveBeenCalledWith(jwt);
      expect(result).toBe(claims);
    });
  });

  describe('decodeJwtClaims', () => {
    const testCases: {
      scenario: string;
      session: SessionResponse;
      claims: AuthorizationClaims;
      expectedSessionToken: SessionToken;
    }[] = [
      {
        scenario: 'claims use TID v2 format',
        session: {
          accessToken: 'fakeAccessToken',
          token: 'fakejwt',
          expires: '2021-04-27T20:38:07Z',
        },
        claims: {
          'http://wso2.org/claims/uuid': 'fakeUuid',
          'http://wso2.org/claims/firstname': 'Mona',
          'http://wso2.org/claims/lastname': 'Lisa',
          'http://wso2.org/claims/emailaddress': 'mona@louvre',
        },
        expectedSessionToken: {
          expires: '2021-04-27T20:38:07Z',
          accessToken: 'fakeAccessToken',
          uuid: 'fakeUuid',
          name: 'Mona Lisa',
          email: 'mona@louvre',
          roles: [],
          jwt: 'fakejwt',
        },
      },
      {
        scenario: 'claims use TID v4 format',
        session: {
          accessToken: 'fakeAccessToken',
          token: 'fakejwt',
          expires: '2021-04-27T20:38:07Z',
        },
        claims: {
          sub: 'fakeUuid',
          given_name: 'Mona',
          family_name: 'Lisa',
          email: 'mona@louvre',
          role: ['admin'],
        },
        expectedSessionToken: {
          expires: '2021-04-27T20:38:07Z',
          accessToken: 'fakeAccessToken',
          uuid: 'fakeUuid',
          name: 'Mona Lisa',
          email: 'mona@louvre',
          roles: ['admin'],
          jwt: 'fakejwt',
        },
      },
      // TODO: test non-array roles in different it
    ];
    testCases.forEach((testCase) =>
      it(`if ${testCase.scenario}, should decode session claims into session token`, () => {
        spyOn(service, 'decodeJwtClaims').and.returnValue(testCase.claims);

        const result = service.buildSessionToken(testCase.session);

        expect(service.decodeJwtClaims).toHaveBeenCalledWith(testCase.session.token);
        expect(result).toEqual(testCase.expectedSessionToken);
      })
    );
  });
});
