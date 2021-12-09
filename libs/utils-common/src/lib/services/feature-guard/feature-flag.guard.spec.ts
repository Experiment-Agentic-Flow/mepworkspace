import { TestBed, inject } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { readFirst } from '@nrwl/angular/testing/src/testing-utils';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { EMPTY, Observable, of } from 'rxjs';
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
      featureFlagData$: EMPTY
    };

    TestBed.configureTestingModule({
      providers: [
        FeatureFlagGuard,
        { provide: StateService, useFactory: () => stateService },
        { provide: Router, useClass: RouterStub }
      ]
    });
    featureFlagGuard = TestBed.inject(FeatureFlagGuard);
  });

  it('should inject the guard', inject([FeatureFlagGuard], (featureFlagGuard: FeatureFlagGuard) => {
    expect(featureFlagGuard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst(featureFlagGuard.buildTree('url'));
    expect(tree).toBeTruthy();
  });

  it('canActivate should activate if featureFlag is true', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlagGuard: { name: 'featureFlag' }
      }
    };
    stateService.featureFlagData$ = of(<any>{
      featureFlag: true
    });

    const emits = [];
    const subject = TestBed.inject(FeatureFlagGuard);
    subject.canActivate(next).subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('canActivate should not activate if featureFlag is false', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlagGuard: { name: '' }
      }
    };
    stateService.featureFlagData$ = of(<any>{
      featureFlag: false
    });
    const expected$ = hot('d|', { d: 'TEST' });
    spyOn(featureFlagGuard, 'buildTree').and.callFake(() => expected$);
    expect(featureFlagGuard.canActivate(next)).toBeObservable(expected$);
  });

  it('canActivateChild should activate the route when featureFlag is true', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlagGuard: { name: 'TruEst_flagName', redirectTo: '', useDefaultRedirect: true }
      }
    };
    stateService.featureFlagData$ = of(<any>{
      TruEst_flagName: true
    });

    const emits = [];
    const subject = TestBed.inject(FeatureFlagGuard);
    subject.canActivateChild(next).subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('canActivateChild should NOT activate the route when featureFlag is false', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlagGuard: { name: '', redirectTo: 'estimates' }
      }
    };
    stateService.featureFlagData$ = of(<any>{
      featureFlag: false
    });
    const expected$ = hot('d|', { d: 'testData' });

    spyOn(featureFlagGuard, 'buildTree').and.callFake(() => expected$);
    expect(featureFlagGuard.canActivateChild(next)).toBeObservable(expected$);
  });

  describe('activateRoute()', ()=>{
    it('should return true if feature flag value is true for provided flag name', ()=>{
      const stateService = TestBed.inject(StateService);
      stateService.featureFlagData$ = of(<any>{ TruEst_Flag42: true });

      const nextData = <any>{ data: { featureFlagGuard: {
        name: 'TruEst_Flag42',
        redirectTo: '',
        useDefaultRedirect: true
      } } };

      const result$ = featureFlagGuard.activateRoute(nextData);

      let result;
      result$.subscribe(activateResult => result = activateResult);

      expect(result).toBe(true);
    });

    [
      { projectsFlag: true, redirect: '', useDefaultRedirect: true, expected: 'projects' },
      { projectsFlag: false, redirect: '', useDefaultRedirect: true, expected: 'estimates' },
      { projectsFlag: true, redirect: '', useDefaultRedirect: false, expected: 'projects' },
      { projectsFlag: false, redirect: '', useDefaultRedirect: false, expected: 'estimates' },
      { projectsFlag: true, redirect: 'my-route', useDefaultRedirect: true, expected: 'projects' },
      { projectsFlag: false, redirect: 'my-route', useDefaultRedirect: true, expected: 'estimates' },
      { projectsFlag: true, redirect: 'my-route', useDefaultRedirect: false, expected: 'my-route' },
      { projectsFlag: false, redirect: 'my-route', useDefaultRedirect: false, expected: 'my-route' }
    ]
    .forEach(({ projectsFlag, redirect, useDefaultRedirect, expected })=>{
      it(`should redirect to /${expected} if projects feature flag is ${projectsFlag}, redirect path is ${redirect || 'empty string'}, use default redirect option is ${useDefaultRedirect}, and provided feature flag is false`, ()=>{
        const stateService = TestBed.inject(StateService);
        stateService.featureFlagData$ = of(<any>{ 
          TruEst_Flag42: false,
          TruEst_Projects: projectsFlag,
        });

        const nextData = <any>{ data: { featureFlagGuard: {
          name: 'TruEst_Flag42',
          redirectTo: redirect,
          useDefaultRedirect: useDefaultRedirect
        } } };

        const treeSpy = spyOn(featureFlagGuard, 'buildTree').and.callThrough();

        const result$ = featureFlagGuard.activateRoute(nextData);
        result$.subscribe();

        expect(treeSpy).toHaveBeenCalledWith(expected);
      });
    });

    [
      { projectsFlag: true, nextData: { data: undefined }, expected: 'projects' },
      { projectsFlag: false, nextData: { data: undefined }, expected: 'estimates' },
      { projectsFlag: true, nextData: { data: { featureFlagGuard: undefined } }, expected: 'projects' },
      { projectsFlag: false, nextData: { data: { featureFlagGuard: undefined } }, expected: 'estimates' },
      { projectsFlag: true, nextData: { data: { featureFlagGuard: { name: undefined } } }, expected: 'projects' },
      { projectsFlag: false, nextData: { data: { featureFlagGuard: { name: undefined } } }, expected: 'estimates' },
      { projectsFlag: true, nextData: { data: { featureFlagGuard: { useDefaultRedirect: undefined } } }, expected: 'projects' },
      { projectsFlag: false, nextData: { data: { featureFlagGuard: { useDefaultRedirect: undefined } } }, expected: 'estimates' },
      { projectsFlag: true, nextData: { data: { featureFlagGuard: { redirectTo: undefined } } }, expected: 'projects' },
      { projectsFlag: false, nextData: { data: { featureFlagGuard: { redirectTo: undefined } } }, expected: 'estimates' },
    ]
    .forEach(({ projectsFlag, nextData, expected })=>{
      it(`should redirect to /${expected} if projects feature flag is ${projectsFlag} and the next data is missing, and provided feature flag is false`, ()=>{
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
