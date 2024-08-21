import { TestBed, inject } from '@angular/core/testing';
import { UrlTree } from '@angular/router';
import { EMPTY, Observable, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../../../../../../libs/shared/legacy/utils-common/src';
import { GraphicalTakeoffGuard } from './graphicaltakeoff.guard';

describe('GraphicalTakeoffGuard', () => {
  let guard: GraphicalTakeoffGuard;
  let stateService: StateService;

  beforeEach(() => {
    stateService = <any>{
      featureFlagData$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        GraphicalTakeoffGuard,
        { provide: StateService, useFactory: () => stateService },
      ],
    });
    guard = TestBed.inject(GraphicalTakeoffGuard);
  });

  it('should inject the guard', inject([GraphicalTakeoffGuard], (GraphicalTakeoffGuard: GraphicalTakeoffGuard) => {
    expect(GraphicalTakeoffGuard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await guard.buildTree('url');
    expect(tree).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should activate if feature flag is false', () => {
      stateService.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: false });

      const nextData = <any>{
        data: {
          graphicalTakeoffGuard: {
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
      stateService.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: true });

      const nextData = <any>{
        data: {
          graphicalTakeoffGuard: {
            name: 'LC_3dQuantityTakeoff',
            redirectTo: 'my-route',
            useDefaultRedirect: false,
          },
        },
      };

      const buildTreeSpy = spyOn(guard, 'buildTree').and.returnValue(of(new UrlTree()));
      const result$ = guard.canActivate(nextData);
      result$.subscribe();

      expect(buildTreeSpy).toHaveBeenCalledWith('my-route');
    });

    it('should redirect to default home path if useDefaultRedirect is true or redirectTo is empty', () => {
      stateService.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: true });

      const nextData = <any>{
        data: {
          graphicalTakeoffGuard: {
            name: 'LC_3dQuantityTakeoff',
            redirectTo: '',
            useDefaultRedirect: true,
          },
        },
      };

      const buildTreeSpy = spyOn(guard, 'buildTree').and.returnValue(of(new UrlTree()));
      
      const result$ = guard.canActivate(nextData);
      result$.subscribe();

      expect(buildTreeSpy).toHaveBeenCalledWith('');
    });
  });

  describe('activateRoute', () => {
    const nextData = <any>{
      data: {
        graphicalTakeoffGuard: {
          name: 'LC_3dQuantityTakeoff',
          redirectTo: 'my-route',
          useDefaultRedirect: false,
        },
      },
    };

    it('should redirect to the specified path if feature flag value is true', () => {
      stateService.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: true });

      const buildTreeSpy = spyOn(guard, 'buildTree').and.returnValue(of(new UrlTree()));

      const result$ = guard.activateRoute(nextData);
      result$.subscribe();

      expect(buildTreeSpy).toHaveBeenCalledWith('my-route');
    });

    it('should return true if feature flag value is false', () => {
      stateService.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: false });

      const result$ = guard.activateRoute(nextData);

      let result;
      result$.subscribe((activateResult) => (result = activateResult));

      expect(result).toBe(true);
    });
  });

  describe('canActivateChild', () => {
    const nextData = <any>{
      data: {
        graphicalTakeoffGuard: {
          name: 'LC_3dQuantityTakeoff',
          redirectTo: 'my-route',
          useDefaultRedirect: false,
        },
      },
    };

    it('should redirect to the specified path if feature flag value is true', () => {
      stateService.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: true });

      const buildTreeSpy = spyOn(guard, 'buildTree').and.returnValue(of(new UrlTree()));

      const result$ = guard.canActivateChild(nextData);
      result$.subscribe();

      expect(buildTreeSpy).toHaveBeenCalledWith('my-route');
    });

    it('should return true if feature flag value is false', () => {
      stateService.featureFlagData$ = of(<any>{ LC_3dQuantityTakeoff: false });

      const result$ = guard.canActivateChild(nextData);

      let result;
      result$.subscribe((activateResult) => (result = activateResult));

      expect(result).toBe(true);
    });
  });
});
