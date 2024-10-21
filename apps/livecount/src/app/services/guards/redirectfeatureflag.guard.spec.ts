import { TestBed, inject } from '@angular/core/testing';
import { UrlTree } from '@angular/router';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EMPTY, of } from 'rxjs';
import { RedirectFeatureFlagGuard } from './redirectfeatureflag.guard';

describe('RedirectFeatureFlagGuard', () => {
  let guard: RedirectFeatureFlagGuard;
  let featureFlagApi: FeatureFlagsApi;

  beforeEach(() => {
    featureFlagApi = <any>{
      featureFlagData$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [RedirectFeatureFlagGuard, { provide: FeatureFlagsApi, useFactory: () => featureFlagApi }],
    });
    guard = TestBed.inject(RedirectFeatureFlagGuard);
  });

  it('should inject the guard', inject(
    [RedirectFeatureFlagGuard],
    (redirectFeatureFlagGuard: RedirectFeatureFlagGuard) => {
      expect(redirectFeatureFlagGuard).toBeTruthy();
    }
  ));

  it('should build a tree', async () => {
    const tree = await guard.buildTree('url');
    expect(tree).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should activate if feature flag is false', () => {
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

      const result$ = guard.canActivate(nextData);

      let result;
      result$.subscribe((activateResult) => (result = activateResult));

      expect(result).toEqual(true);
    });

    it('should not activate if feature flag is true', () => {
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

      const buildTreeSpy = jest.spyOn(guard, 'buildTree').mockReturnValue(of(new UrlTree()));
      const result$ = guard.canActivate(nextData);
      result$.subscribe();

      expect(buildTreeSpy).toHaveBeenCalledWith('my-route');
    });

    it('should redirect to default home path if useDefaultRedirect is true or redirectTo is empty', () => {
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

      const buildTreeSpy = jest.spyOn(guard, 'buildTree').mockReturnValue(of(new UrlTree()));

      const result$ = guard.canActivate(nextData);
      result$.subscribe();

      expect(buildTreeSpy).toHaveBeenCalledWith('');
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

    it('should redirect to the specified path if feature flag value is true', () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: true });

      const buildTreeSpy = jest.spyOn(guard, 'buildTree').mockReturnValue(of(new UrlTree()));

      const result$ = guard.activateRoute(nextData);
      result$.subscribe();

      expect(buildTreeSpy).toHaveBeenCalledWith('my-route');
    });

    it('should return true if feature flag value is false', () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: false });

      const result$ = guard.activateRoute(nextData);

      let result;
      result$.subscribe((activateResult) => (result = activateResult));

      expect(result).toBe(true);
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

    it('should redirect to the specified path if feature flag value is true', () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: true });

      const buildTreeSpy = jest.spyOn(guard, 'buildTree').mockReturnValue(of(new UrlTree()));

      const result$ = guard.canActivateChild(nextData);
      result$.subscribe();

      expect(buildTreeSpy).toHaveBeenCalledWith('my-route');
    });

    it('should return true if feature flag value is false', () => {
      featureFlagApi.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: false });

      const result$ = guard.canActivateChild(nextData);

      let result;
      result$.subscribe((activateResult) => (result = activateResult));

      expect(result).toBe(true);
    });
  });
});
