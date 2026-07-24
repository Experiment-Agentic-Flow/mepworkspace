import { TestBed } from '@angular/core/testing';
import { AuthorizationClaims } from '../models/authorization-claims.model';
import { SessionResponse } from '../models/session-response.model';
import { SessionToken } from '../models/session-token.model';

import { TokenParserService } from './token-parser.service';

describe('TokenParserService', () => {
  let service: TokenParserService;
  let jwt_decode: any;

  beforeEach(() => {
    service = TestBed.inject(TokenParserService);
    jwt_decode = service.mepJwtDecode.jwt_decode = jest.fn();
  });

  describe('decodeJwtClaims', () => {
    it('should decode jwt', () => {
      const jwt = 'iamnotreallyajwt';
      const claims = { email: 'mona@louvre' } as AuthorizationClaims;
      jwt_decode.mockReturnValue(claims);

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
        scenario: 'missing role claims',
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
          role: undefined,
        },
        expectedSessionToken: {
          expires: '2021-04-27T20:38:07Z',
          accessToken: 'fakeAccessToken',
          uuid: 'fakeUuid',
          name: 'Mona Lisa',
          email: 'mona@louvre',
          roles: [],
          jwt: 'fakejwt',
          licenseId: undefined,
          customerId: undefined,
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
          mep_license_id: 'fake-license-id',
          CustomerId: 'fake-customer-id',
        },
        expectedSessionToken: {
          expires: '2021-04-27T20:38:07Z',
          accessToken: 'fakeAccessToken',
          uuid: 'fakeUuid',
          name: 'Mona Lisa',
          email: 'mona@louvre',
          roles: ['admin'],
          jwt: 'fakejwt',
          licenseId: 'fake-license-id',
          customerId: 'fake-customer-id',
        },
      },
    ];
    testCases.forEach((testCase) =>
      it(`if ${testCase.scenario}, should decode session claims into session token`, () => {
        jest.spyOn(service, 'decodeJwtClaims').mockReturnValue(testCase.claims);

        const result = service.buildSessionToken(testCase.session);

        expect(service.decodeJwtClaims).toHaveBeenCalledWith(testCase.session.token);
        expect(result).toEqual(testCase.expectedSessionToken);
      })
    );
  });
});
