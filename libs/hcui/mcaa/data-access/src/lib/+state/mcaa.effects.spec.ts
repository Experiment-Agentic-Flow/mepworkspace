import { of, ReplaySubject, throwError } from 'rxjs';
import { McaaEffects } from './mcaa.effects';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import * as McaaActions from './mcaa.actions';
import { McaaAuthService } from '../services/mcaa-auth.service';
import { McaaAuthDetails } from '../models/mcaa-auth-details.model';
import { CookieOptions, CookieService } from 'ngx-cookie-service';
import { using } from 'jasmine-test-cases';
import { hot } from 'jasmine-marbles';

describe('Mcaa Effects', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const initialState = {
      mcaa: {},
    };
    const mcaaAuthServiceStub = {
      isTokenValid() {},
    };
    const cookieServiceStub = {
      set() {},
      get() {},
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        McaaEffects,
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
        { provide: McaaAuthService, useFactory: () => mcaaAuthServiceStub },
        { provide: CookieService, useFactory: () => cookieServiceStub },
      ],
    });
  });

  describe('authenticateMcaaToken$', () => {
    it('should save the Mcaa details if Mcaa Token valid', () => {
      const mcaaAuthService: McaaAuthService = TestBed.inject(McaaAuthService);
      const mcaaAuthDetails: McaaAuthDetails = {
        mcaaToken: 'mcaaToken',
        mcaaLinkDate: new Date(),
        mcaaTokenExpired: false,
      };
      const cookieService: CookieService = TestBed.inject(CookieService);
      spyOn(mcaaAuthService, 'isTokenValid').withArgs('mcaaToken').and.returnValue(of(true));
      spyOn(cookieService, 'set');
      const subject: McaaEffects = TestBed.inject(McaaEffects);

      const emits = [];
      subject.authenticateMcaaToken$.subscribe((action) => emits.push(action));

      actions$.next(
        McaaActions.authenticateMcaaToken({
          mcaaAuthDetails,
          isAtLogonCheck: false,
          existingMcaaAuthDetails: undefined,
        })
      );

      expect(emits[0]).toEqual(McaaActions.saveMcaaDetails(mcaaAuthDetails));
      expect(cookieService.set).toHaveBeenCalledWith('MEPMcaa', JSON.stringify(mcaaAuthDetails), 90 as CookieOptions);
    });

    it('should set the Mcaa details are expired if Mcaa Token not valid and happen on login', () => {
      const mcaaAuthService: McaaAuthService = TestBed.inject(McaaAuthService);
      const mcaaAuthDetails: McaaAuthDetails = {
        mcaaToken: 'mcaaToken',
        mcaaLinkDate: new Date(),
        mcaaTokenExpired: false,
      };
      const cookieService: CookieService = TestBed.inject(CookieService);
      spyOn(mcaaAuthService, 'isTokenValid').withArgs('mcaaToken').and.returnValue(of(false));
      spyOn(cookieService, 'set');
      const subject: McaaEffects = TestBed.inject(McaaEffects);

      const emits = [];
      subject.authenticateMcaaToken$.subscribe((action) => emits.push(action));

      actions$.next(
        McaaActions.authenticateMcaaToken({ mcaaAuthDetails, isAtLogonCheck: true, existingMcaaAuthDetails: undefined })
      );

      expect(emits[0]).toEqual(McaaActions.expireMcaaToken({ ...mcaaAuthDetails, mcaaTokenExpired: true }));
      expect(cookieService.set).toHaveBeenCalledWith(
        'MEPMcaa',
        JSON.stringify({ ...mcaaAuthDetails, mcaaTokenExpired: true }),
        90 as CookieOptions
      );
    });

    it('should set the Mcaa details are expired if Mcaa Token not valid and having existing mcaa details', () => {
      const mcaaAuthService: McaaAuthService = TestBed.inject(McaaAuthService);
      const mcaaAuthDetails: McaaAuthDetails = {
        mcaaToken: 'mcaaToken',
        mcaaLinkDate: undefined,
        mcaaTokenExpired: false,
      };
      const cookieService: CookieService = TestBed.inject(CookieService);
      spyOn(mcaaAuthService, 'isTokenValid').withArgs('mcaaToken').and.returnValue(of(false));
      spyOn(cookieService, 'set');
      const subject: McaaEffects = TestBed.inject(McaaEffects);

      const emits = [];
      subject.authenticateMcaaToken$.subscribe((action) => emits.push(action));

      actions$.next(
        McaaActions.authenticateMcaaToken({
          mcaaAuthDetails,
          isAtLogonCheck: false,
          existingMcaaAuthDetails: mcaaAuthDetails,
        })
      );

      expect(emits[0].payload.mcaaLinkDate).toEqual(jasmine.any(Date));
    });

    it('should return mcaa authentication failed if Mcaa Token not valid', () => {
      const mcaaAuthService: McaaAuthService = TestBed.inject(McaaAuthService);
      const mcaaAuthDetails: McaaAuthDetails = {
        mcaaToken: 'mcaaToken',
        mcaaLinkDate: new Date(),
        mcaaTokenExpired: false,
      };
      const cookieService: CookieService = TestBed.inject(CookieService);
      spyOn(mcaaAuthService, 'isTokenValid').withArgs('mcaaToken').and.returnValue(of(false));
      spyOn(cookieService, 'set');
      const subject: McaaEffects = TestBed.inject(McaaEffects);

      const emits = [];
      subject.authenticateMcaaToken$.subscribe((action) => emits.push(action));

      actions$.next(
        McaaActions.authenticateMcaaToken({
          mcaaAuthDetails,
          isAtLogonCheck: false,
          existingMcaaAuthDetails: undefined,
        })
      );

      expect(emits[0]).toEqual(McaaActions.failedMcaaAuthentication());
    });

    //For code coverage added this test. we should remove once problem fixed.
    it('should set the mcaa token as valid when server return error', () => {
      const mcaaAuthService: McaaAuthService = TestBed.inject(McaaAuthService);
      const mcaaAuthDetails: McaaAuthDetails = {
        mcaaToken: 'mcaaToken',
        mcaaLinkDate: new Date(),
        mcaaTokenExpired: false,
      };
      const cookieService: CookieService = TestBed.inject(CookieService);
      spyOn(mcaaAuthService, 'isTokenValid').withArgs('mcaaToken').and.returnValue(throwError('Error'));
      spyOn(cookieService, 'set');
      const subject: McaaEffects = TestBed.inject(McaaEffects);

      const emits = [];
      subject.authenticateMcaaToken$.subscribe((action) => emits.push(action));

      actions$.next(
        McaaActions.authenticateMcaaToken({
          mcaaAuthDetails,
          isAtLogonCheck: false,
          existingMcaaAuthDetails: undefined,
        })
      );

      expect(emits[0]).toEqual(McaaActions.saveMcaaDetails(mcaaAuthDetails));
      expect(cookieService.set).toHaveBeenCalledWith('MEPMcaa', JSON.stringify(mcaaAuthDetails), 90 as CookieOptions);
    });

    //For code coverage added this test. we should remove once problem fixed.
    it('should set the mcaa token as valid with authenticated date is today when server return error', () => {
      const mcaaAuthService: McaaAuthService = TestBed.inject(McaaAuthService);
      const mcaaAuthDetails: McaaAuthDetails = {
        mcaaToken: 'mcaaToken',
        mcaaLinkDate: undefined,
        mcaaTokenExpired: false,
      };
      const cookieService: CookieService = TestBed.inject(CookieService);
      spyOn(mcaaAuthService, 'isTokenValid').withArgs('mcaaToken').and.returnValue(throwError('Error'));
      spyOn(cookieService, 'set');
      const subject: McaaEffects = TestBed.inject(McaaEffects);

      const emits = [];
      subject.authenticateMcaaToken$.subscribe((action) => emits.push(action));

      actions$.next(
        McaaActions.authenticateMcaaToken({
          mcaaAuthDetails,
          isAtLogonCheck: false,
          existingMcaaAuthDetails: undefined,
        })
      );

      expect(emits[0].payload.mcaaLinkDate).toEqual(jasmine.any(Date));
    });
  });

  describe('checkMcaaAuthentication$', () => {
    using
      .cases(
        [{ mcaaAuthDetails: undefined }],
        [{ mcaaAuthDetails: '' }],
        [
          {
            mcaaAuthDetails: {
              mcaaTokenExpired: undefined,
              mcaaLinkDate: undefined,
              mcaaToken: undefined,
            },
          },
        ]
      )
      .it(
        'should return mcaaAuthenticationTokenNotFound action when MEPMcaa cookie is not found or is invalid on authenticateMcaaTokenOnLogin action',
        (cookie) => {
          const cookieService: CookieService = TestBed.inject(CookieService);
          spyOn(cookieService, 'get').and.returnValue(JSON.stringify(cookie.mcaaAuthDetails));

          actions$.next(McaaActions.authenticateMcaaTokenOnLogin());

          const subject: McaaEffects = TestBed.inject(McaaEffects);
          expect(subject.checkMcaaAuthentication$).toBeObservable(
            hot('a', { a: McaaActions.mcaaAuthenticationTokenNotFound() })
          );
        }
      );

    it('should return authenticateMcaaToken and authenticateMcaaTokenOnLoginCalled actions when mcaaAuthDetails are valid on authenticateMcaaTokenOnLogin action', () => {
      const cookieService: CookieService = TestBed.inject(CookieService);
      const mcaaAuthDetails: McaaAuthDetails = <any>{
        mcaaLinkDate: '2021-02-26T08:16:22.164Z',
        mcaaTokenExpired: true,
        mcaaToken: '1234',
      };
      const mcaaAuthDetailsString = `{"mcaaTokenExpired": true, "mcaaLinkDate": "${mcaaAuthDetails.mcaaLinkDate}", "mcaaToken": "${mcaaAuthDetails.mcaaToken}"}`;
      spyOn(cookieService, 'get').and.returnValue(mcaaAuthDetailsString);

      actions$.next(McaaActions.authenticateMcaaTokenOnLogin());

      const subject: McaaEffects = TestBed.inject(McaaEffects);
      expect(subject.checkMcaaAuthentication$).toBeObservable(
        hot('(ab)', {
          a: McaaActions.authenticateMcaaToken({
            mcaaAuthDetails: mcaaAuthDetails,
            isAtLogonCheck: true,
            existingMcaaAuthDetails: undefined,
          }),
          b: McaaActions.authenticateMcaaTokenOnLoginCalled(),
        })
      );
    });
  });
});
