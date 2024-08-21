import { TestBed, inject } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { EMPTY, Observable, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { QuantityTakeoffGuard } from './quantitytakeoff.guard';
import { StateService } from '../../../../../../libs/shared/legacy/utils-common/src';

describe('QuantityTakeoffGuard', () => {
  let guard: QuantityTakeoffGuard;
  let stateService: StateService;

  class RouterStub {
    parseUrl(): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  beforeEach(() => {
    stateService = <any>{
      featureFlagData$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffGuard,
        { provide: StateService, useFactory: () => stateService },
        { provide: Router, useClass: RouterStub },
      ],
    });
    guard = TestBed.inject(QuantityTakeoffGuard);
  });

  it('should inject the guard', inject([QuantityTakeoffGuard], (QuantityTakeoffGuard: QuantityTakeoffGuard) => {
    expect(QuantityTakeoffGuard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await guard.buildTree('url').pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should activate if feature flag is false', () => {
      stateService.featureFlagData$ = of(<any>{ TruEst_Flag42: false });

      const nextData = <any>{
        data: {
          quantityTakeoffGuard: {
            name: 'TruEst_Flag42',
            redirectTo: 'my-route',
            useDefaultRedirect: false,
          },
        },
      };

      const result$ = guard.canActivate(nextData);

      let result;
      result$.subscribe((activateResult) => (result = activateResult));

      expect(result).toEqual(true);
    })

    it('should not activate if feature flag is true', () => {
        stateService.featureFlagData$ = of(<any>{ TruEst_Flag42: true });
  
        const nextData = <any>{
          data: {
            quantityTakeoffGuard: {
              name: 'TruEst_Flag42',
              redirectTo: 'my-route',
              useDefaultRedirect: false,
            },
          },
        };
  
        const buildTreeSpy = spyOn(guard, 'buildTree').and.returnValue(of(new UrlTree()));
        const result$ = guard.canActivate(nextData);
        result$.subscribe();

        expect(buildTreeSpy).toHaveBeenCalledWith('my-route');
      })
  })

  describe('activateRoute', () => {
    it('should redirect to the specified path if feature flag value is true', () => {
        stateService.featureFlagData$ = of(<any>{ TruEst_Flag42: true });

        const nextData = <any>{
          data: {
            quantityTakeoffGuard: {
              name: 'TruEst_Flag42',
              redirectTo: 'my-route',
              useDefaultRedirect: false,
            },
          },
        };

        const buildTreeSpy = spyOn(guard, 'buildTree').and.returnValue(of(new UrlTree()));

        const result$ = guard.activateRoute(nextData);
        result$.subscribe();

        expect(buildTreeSpy).toHaveBeenCalledWith('my-route');
    })

    it('should return true if feature flag value is false', () => {
      stateService.featureFlagData$ = of(<any>{ TruEst_Flag42: false });

      const nextData = <any>{
        data: {
          quantityTakeoffGuard: {
            name: 'TruEst_Flag42',
            redirectTo: 'my-route',
            useDefaultRedirect: false,
          },
        },
      };

      const result$ = guard.activateRoute(nextData);

      let result;
      result$.subscribe((activateResult) => (result = activateResult));

      expect(result).toBe(true);
    });
  })

  describe('canActivateChild', () => {
    it('should redirect to the specified path if feature flag value is true', () => {
        stateService.featureFlagData$ = of(<any>{ TruEst_Flag42: true });

        const nextData = <any>{
          data: {
            quantityTakeoffGuard: {
              name: 'TruEst_Flag42',
              redirectTo: 'my-route',
              useDefaultRedirect: false,
            },
          },
        };

        const buildTreeSpy = spyOn(guard, 'buildTree').and.returnValue(of(new UrlTree()));

        const result$ = guard.canActivateChild(nextData);
        result$.subscribe();

        expect(buildTreeSpy).toHaveBeenCalledWith('my-route');
    })

    it('should return true if feature flag value is false', () => {
      stateService.featureFlagData$ = of(<any>{ TruEst_Flag42: false });

      const nextData = <any>{
        data: {
          quantityTakeoffGuard: {
            name: 'TruEst_Flag42',
            redirectTo: 'my-route',
            useDefaultRedirect: false,
          },
        },
      };

      const result$ = guard.canActivateChild(nextData);

      let result;
      result$.subscribe((activateResult) => (result = activateResult));

      expect(result).toBe(true);
    });
  })
});
