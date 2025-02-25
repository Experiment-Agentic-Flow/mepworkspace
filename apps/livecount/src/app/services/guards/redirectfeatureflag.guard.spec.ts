import { TestBed } from '@angular/core/testing';
import { GuardResult, Router, UrlTree } from '@angular/router';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { canActivateWithFeatureFlag } from './redirectfeatureflag.guard';

describe('canActivateWithFeatureFlag', () => {
  let featureFlagApi: FeatureFlagsApi;
  let router: Router;

  beforeEach(() => {
    featureFlagApi = <any>{
      featureFlagData$: EMPTY,
    };

    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: FeatureFlagsApi, useFactory: () => featureFlagApi },
        { provide: Router, useValue: router },
      ],
    });
  });

  describe('canActivate', () => {
    it('should activate if feature flag is false', async () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: false });

      const nextData = <any>{
        data: {
          redirectFeatureFlagGuard: {
            name: 'LC_3dQuantityTakeoff',
            redirectTo: 'my-route',
            useDefaultRedirect: false,
          },
        },
      };

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithFeatureFlag(nextData, undefined) as Observable<GuardResult>)
      );

      expect(result).toEqual(true);
    });

    it('should not activate if feature flag is true', async () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: true });

      const nextData = <any>{
        data: {
          redirectFeatureFlagGuard: {
            name: 'LC_3dQuantityTakeoff',
            redirectTo: 'my-route',
            useDefaultRedirect: false,
          },
        },
      };

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithFeatureFlag(nextData, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual('my-route');
    });

    it('should redirect to default home path if useDefaultRedirect is true or redirectTo is empty', async () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: true });

      const nextData = <any>{
        data: {
          redirectFeatureFlagGuard: {
            name: 'LC_3dQuantityTakeoff',
            redirectTo: '',
            useDefaultRedirect: true,
          },
        },
      };

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithFeatureFlag(nextData, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual('');
    });
  });

  describe('activateRoute', () => {
    const nextData = <any>{
      data: {
        redirectFeatureFlagGuard: {
          name: 'LC_3dQuantityTakeoff',
          redirectTo: 'my-route',
          useDefaultRedirect: false,
        },
      },
    };

    it('should redirect to the specified path if feature flag value is true', async () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: true });

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithFeatureFlag(nextData, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual('my-route');
    });

    it('should return true if feature flag value is false', async () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: false });

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithFeatureFlag(nextData, undefined) as Observable<GuardResult>)
      );

      expect(result).toEqual(true);
    });
  });

  describe('canActivateChild', () => {
    const nextData = <any>{
      data: {
        redirectFeatureFlagGuard: {
          name: 'LC_3dQuantityTakeoff',
          redirectTo: 'my-route',
          useDefaultRedirect: false,
        },
      },
    };

    it('should redirect to the specified path if feature flag value is true', async () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: true });

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithFeatureFlag(nextData, undefined) as Observable<GuardResult>)
      );

      expect((result as UrlTree).toString()).toEqual('my-route');
    });

    it('should return true if feature flag value is false', async () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: false });

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(canActivateWithFeatureFlag(nextData, undefined) as Observable<GuardResult>)
      );

      expect(result).toEqual(true);
    });
  });
});
