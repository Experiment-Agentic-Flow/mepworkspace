import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Data, GuardResult, Router, UrlTree } from '@angular/router';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { canActivateWithFeatureFlag } from './with-feature-flag.guard';

describe('canActivateWithFeatureFlag', () => {
  let router: Router;

  beforeEach(() => {
    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });
    const stateService: StateService = <any>{
      featureFlagData$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: StateService, useFactory: () => stateService },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('should return true if feature flag value is true for provided flag name', async () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureFlagData$ = of(<any>{ TruEst_Flag42: true });

    const nextData = <any>{
      data: {
        featureFlagGuard: {
          name: 'TruEst_Flag42',
          redirectTo: '',
          useDefaultRedirect: true,
        },
      },
    };

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithFeatureFlag(nextData, undefined) as Observable<GuardResult>)
    );

    expect(result).toEqual(true);
  });

  [
    { projectsFlag: true, redirect: '', useDefaultRedirect: true, expected: '' },
    { projectsFlag: true, redirect: '', useDefaultRedirect: false, expected: '' },
    { projectsFlag: true, redirect: 'my-route', useDefaultRedirect: true, expected: '' },
    { projectsFlag: true, redirect: 'my-route', useDefaultRedirect: false, expected: 'my-route' },
    { projectsFlag: false, redirect: 'my-route', useDefaultRedirect: false, expected: 'my-route' },
  ].forEach(({ projectsFlag, redirect, useDefaultRedirect, expected }) => {
    it(`should redirect to /${expected} if projects feature flag is ${projectsFlag}, redirect path is ${
      redirect || 'empty string'
    }, use default redirect option is ${useDefaultRedirect}, and provided feature flag is false`, async () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureFlagData$ = of(<any>{
        TruEst_Flag42: false,
        TruEst_Projects: projectsFlag,
      });

      const nextData = <any>{
        data: {
          featureFlagGuard: {
            name: 'TruEst_Flag42',
            redirectTo: redirect,
            useDefaultRedirect: useDefaultRedirect,
          },
        },
      };

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithFeatureFlag(nextData, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual(expected);
    });
  });

  [
    { projectsFlag: true, nextData: { data: undefined as Data } as ActivatedRouteSnapshot, expected: '' },
    {
      projectsFlag: true,
      nextData: { data: { featureFlagGuard: undefined } as Data } as ActivatedRouteSnapshot,
      expected: '',
    },
    {
      projectsFlag: true,
      nextData: { data: { featureFlagGuard: { name: undefined } } as Data } as ActivatedRouteSnapshot,
      expected: '',
    },
    {
      projectsFlag: true,
      nextData: { data: { featureFlagGuard: { useDefaultRedirect: undefined } } as Data } as ActivatedRouteSnapshot,
      expected: '',
    },
    {
      projectsFlag: true,
      nextData: { data: { featureFlagGuard: { redirectTo: undefined } } as Data } as ActivatedRouteSnapshot,
      expected: '',
    },
  ].forEach(({ projectsFlag, nextData, expected }) => {
    it(`should redirect to /${expected} if projects feature flag is ${projectsFlag} and the next data is missing, and provided feature flag is false`, async () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureFlagData$ = of(<any>{
        TruEst_Flag42: false,
        TruEst_Projects: projectsFlag,
      });

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithFeatureFlag(nextData, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual(expected);
    });
  });
});
