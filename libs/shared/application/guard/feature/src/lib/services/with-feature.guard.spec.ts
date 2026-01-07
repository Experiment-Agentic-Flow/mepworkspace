import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, GuardResult, Router, UrlTree } from '@angular/router';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { canActivateWithFeature } from './with-feature.guard';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';

describe('canActivateWithFeature', () => {
  let router: Router;
  let licenseApi: LicenseApi;

  beforeEach(() => {
    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    licenseApi = MockService(LicenseApi);
    licenseApi.license$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: router },
        { provide: LicenseApi, useValue: licenseApi },
      ],
    });
  });

  it('should activate the route if license contains the feature', async () => {
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureGuard: { name: 'feature' },
      },
    };
    const trimbleLicense = {
      features: ['feature'],
    } as TrimbleLicense;

    licenseApi.license$ = of(trimbleLicense);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithFeature(next, undefined) as Observable<GuardResult>)
    );
    expect(result).toBe(true);
  });

  [
    { useDefaultRedirect: true, redirectTo: '', expected: '' },
    { useDefaultRedirect: true, redirectTo: 'url', expected: '' },
    { useDefaultRedirect: false, redirectTo: '', expected: '' },
    { useDefaultRedirect: false, redirectTo: 'url', expected: 'url' },
  ].forEach((testCase) => {
    it(`should navigate the ${
      testCase.expected
    } route if license does NOT contains the feature and use default redirect is ${
      testCase.useDefaultRedirect
    } and redirect to is ${JSON.stringify(testCase.redirectTo)}`, async () => {
      const next: ActivatedRouteSnapshot = <any>{
        data: {
          featureGuard: {
            name: 'feature',
            useDefaultRedirect: testCase.useDefaultRedirect,
            redirectTo: testCase.redirectTo,
          },
        },
      };
      const trimbleLicense = {
        features: ['feature_CORE'],
      } as TrimbleLicense;

      licenseApi.license$ = of(trimbleLicense);

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithFeature(next, undefined) as Observable<GuardResult>)
      );
      expect((result as UrlTree).toString()).toEqual(testCase.expected);
    });
  });
});
