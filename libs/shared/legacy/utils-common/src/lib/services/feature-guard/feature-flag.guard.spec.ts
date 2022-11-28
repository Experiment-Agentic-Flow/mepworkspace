import { TestBed, inject } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { EMPTY, Observable, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { FeatureFlagGuard } from './feature-flag.guard';
import { StateService } from '../../application-services/state.service';

describe('FeatureFlagGuard', () => {
  let featureFlagGuard: FeatureFlagGuard;

  class RouterStub {
    parseUrl(): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  beforeEach(() => {
    const stateService: StateService = <any>{
      featureFlagData$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        FeatureFlagGuard,
        { provide: StateService, useFactory: () => stateService },
        { provide: Router, useClass: RouterStub },
      ],
    });
    featureFlagGuard = TestBed.inject(FeatureFlagGuard);
  });

  it('should inject the guard', inject([FeatureFlagGuard], (featureFlagGuard: FeatureFlagGuard) => {
    expect(featureFlagGuard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await featureFlagGuard.buildTree('url').pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  it('canActivate should activate if a featureFlag is true', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlagGuard: { names: ['featureFlag'] },
      },
    };
    stateService.featureFlagData$ = of(<any>{
      featureFlag: true,
    });

    const emits = [];
    const subject = TestBed.inject(FeatureFlagGuard);
    subject.canActivate(next).subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('canActivate should not activate if all featureFlags are false', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlagGuard: { names: ['', 'featureFlag', 'featureFlag1'] },
      },
    };
    stateService.featureFlagData$ = of(<any>{
      featureFlag: false,
      featureFlag1: false,
    });
    const expected$ = hot('d|', { d: 'TEST' });
    spyOn(featureFlagGuard, 'buildTree').and.callFake(() => expected$);
    expect(featureFlagGuard.canActivate(next)).toBeObservable(expected$);
  });

  it('canActivateChild should activate the route when a featureFlag is true', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlagGuard: { names: ['TruEst_flagName'], redirectTo: '', useDefaultRedirect: true },
      },
    };
    stateService.featureFlagData$ = of(<any>{
      TruEst_flagName: true,
    });

    const emits = [];
    const subject = TestBed.inject(FeatureFlagGuard);
    subject.canActivateChild(next).subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('canActivateChild should NOT activate the route when all featureFlags are false', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlagGuard: { names: ['', 'featureFlag', 'featureFlag1'] },
      },
    };
    stateService.featureFlagData$ = of(<any>{
      featureFlag: false,
      featureFlag1: false,
    });
    const expected$ = hot('d|', { d: 'testData' });

    spyOn(featureFlagGuard, 'buildTree').and.callFake(() => expected$);
    expect(featureFlagGuard.canActivateChild(next)).toBeObservable(expected$);
  });

  describe('activateRoute()', () => {
    it('should return true if a feature flag value is true for provided flag names', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureFlagData$ = of(<any>{ TruEst_Flag42: true });

      const nextData = <any>{
        data: {
          featureFlagGuard: {
            names: ['', 'TruEst_Flag42'],
            redirectTo: '',
            useDefaultRedirect: true,
          },
        },
      };

      const result$ = featureFlagGuard.activateRoute(nextData);

      let result;
      result$.subscribe((activateResult) => (result = activateResult));

      expect(result).toBe(true);
    });

    [
      { projectsFlag: true, redirect: '', useDefaultRedirect: true, expected: 'projects' },
      { projectsFlag: true, redirect: '', useDefaultRedirect: false, expected: 'projects' },
      { projectsFlag: true, redirect: 'my-route', useDefaultRedirect: true, expected: 'projects' },
      { projectsFlag: true, redirect: 'my-route', useDefaultRedirect: false, expected: 'my-route' },
      { projectsFlag: false, redirect: 'my-route', useDefaultRedirect: false, expected: 'my-route' },
    ].forEach(({ projectsFlag, redirect, useDefaultRedirect, expected }) => {
      it(`should redirect to /${expected} if projects feature flag is ${projectsFlag}, redirect path is ${
        redirect || 'empty string'
      }, use default redirect option is ${useDefaultRedirect}, and provided feature flag is false`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureFlagData$ = of(<any>{
          TruEst_Flag42: false,
          TruEst_Projects: projectsFlag,
        });

        const nextData = <any>{
          data: {
            featureFlagGuard: {
              names: ['TruEst_Flag42'],
              redirectTo: redirect,
              useDefaultRedirect: useDefaultRedirect,
            },
          },
        };

        const treeSpy = spyOn(featureFlagGuard, 'buildTree').and.callThrough();

        const result$ = featureFlagGuard.activateRoute(nextData);
        result$.subscribe();

        expect(treeSpy).toHaveBeenCalledWith(expected);
      });
    });

    [
      { projectsFlag: true, nextData: { data: undefined }, expected: 'projects' },
      { projectsFlag: true, nextData: { data: { featureFlagGuard: undefined } }, expected: 'projects' },
      { projectsFlag: true, nextData: { data: { featureFlagGuard: { names: undefined } } }, expected: 'projects' },
      {
        projectsFlag: true,
        nextData: { data: { featureFlagGuard: { useDefaultRedirect: undefined } } },
        expected: 'projects',
      },
      { projectsFlag: true, nextData: { data: { featureFlagGuard: { redirectTo: undefined } } }, expected: 'projects' },
    ].forEach(({ projectsFlag, nextData, expected }) => {
      it(`should redirect to /${expected} if projects feature flag is ${projectsFlag} and the next data is missing, and provided feature flag is false`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureFlagData$ = of(<any>{
          TruEst_Flag42: false,
          TruEst_Projects: projectsFlag,
        });

        const treeSpy = spyOn(featureFlagGuard, 'buildTree').and.callThrough();

        const result$ = featureFlagGuard.activateRoute(<any>nextData);
        result$.subscribe();

        expect(treeSpy).toHaveBeenCalledWith(expected);
      });
    });
  });
});
