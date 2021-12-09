import { TestBed, inject } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { readFirst } from '@nrwl/angular/testing/src/testing-utils';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { EMPTY, Observable, of } from 'rxjs';
import { AntiFeatureFlagGuard } from './anti-feature-flag.guard';
import { StateService } from '../../application-services/state.service';

describe('AntiFeatureFlagGuard', () => {
  let antiFeatureFlagGuard: AntiFeatureFlagGuard;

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
        AntiFeatureFlagGuard,
        { provide: StateService, useFactory: () => stateService },
        { provide: Router, useClass: RouterStub },
      ],
    });
    antiFeatureFlagGuard = TestBed.inject(AntiFeatureFlagGuard);
  });

  it('should inject the guard', inject([AntiFeatureFlagGuard], (antiFeatureFlagGuard: AntiFeatureFlagGuard) => {
    expect(antiFeatureFlagGuard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst(antiFeatureFlagGuard.buildTree('url'));
    expect(tree).toBeTruthy();
  });

  it('canActivate should not activate if antiFeatureFlag is true', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        antiFeatureFlagGuard: { name: 'antiFeatureFlag' },
      },
    };
    stateService.featureFlagData$ = of(<any>{
      antiFeatureFlag: true,
    });

    const expected$ = hot('d|', { d: 'TEST' });
    spyOn(antiFeatureFlagGuard, 'buildTree').and.callFake(() => expected$);
    expect(antiFeatureFlagGuard.canActivate(next)).toBeObservable(expected$);
  });

  it('canActivate should activate if antiFeatureFlag is false', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        antiFeatureFlagGuard: { name: '' },
      },
    };
    stateService.featureFlagData$ = of(<any>{
      antiFeatureFlag: false,
    });

    const emits = [];
    const subject = TestBed.inject(AntiFeatureFlagGuard);
    subject.canActivate(next).subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('canActivateChild should activate the route when flag is false', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        antiFeatureFlagGuard: { name: 'TruEst_flagName', redirectTo: '', useDefaultRedirect: true },
      },
    };
    stateService.featureFlagData$ = of(<any>{
      TruEst_flagName: false,
    });

    const emits = [];
    const subject = TestBed.inject(AntiFeatureFlagGuard);
    subject.canActivateChild(next).subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('canActivateChild should NOT activate the route when flag is true', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        antiFeatureFlagGuard: { name: 'TruEst_flagName', redirectTo: 'estimates' },
      },
    };
    stateService.featureFlagData$ = of(<any>{
      TruEst_flagName: true,
    });
    const expected$ = hot('d|', { d: 'testData' });

    spyOn(antiFeatureFlagGuard, 'buildTree').and.callFake(() => expected$);
    expect(antiFeatureFlagGuard.canActivateChild(next)).toBeObservable(expected$);
  });

  describe('activateRoute()', () => {
    it('should redirect if feature flag value is true for provided flag name', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureFlagData$ = of(<any>{ TruEst_Flag42: true, TruEst_Projects: true });

      const nextData = <any>{
        data: {
          antiFeatureFlagGuard: {
            name: 'TruEst_Flag42',
            redirectTo: '',
            useDefaultRedirect: true,
          },
        },
      };

      const treeSpy = spyOn(antiFeatureFlagGuard, 'buildTree').and.callThrough();

      const result$ = antiFeatureFlagGuard.activateRoute(<any>nextData);
      result$.subscribe();

      expect(treeSpy).toHaveBeenCalledWith('projects');
    });

    [
      { projectsFlag: true, redirect: '', useDefaultRedirect: true, expected: 'projects' },
      { projectsFlag: false, redirect: '', useDefaultRedirect: true, expected: 'estimates' },
      { projectsFlag: true, redirect: '', useDefaultRedirect: false, expected: 'projects' },
      { projectsFlag: false, redirect: '', useDefaultRedirect: false, expected: 'estimates' },
      { projectsFlag: true, redirect: 'my-route', useDefaultRedirect: true, expected: 'projects' },
      { projectsFlag: false, redirect: 'my-route', useDefaultRedirect: true, expected: 'estimates' },
      { projectsFlag: true, redirect: 'my-route', useDefaultRedirect: false, expected: 'my-route' },
      { projectsFlag: false, redirect: 'my-route', useDefaultRedirect: false, expected: 'my-route' },
    ].forEach(({ projectsFlag, redirect, useDefaultRedirect, expected }) => {
      it(`should redirect to /${expected} if projects feature flag is ${projectsFlag}, redirect path is ${
        redirect || 'empty string'
      }, use default redirect option is ${useDefaultRedirect}, and provided feature flag is true`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureFlagData$ = of(<any>{
          TruEst_Flag42: true,
          TruEst_Projects: projectsFlag,
        });

        const nextData = <any>{
          data: {
            antiFeatureFlagGuard: {
              name: 'TruEst_Flag42',
              redirectTo: redirect,
              useDefaultRedirect: useDefaultRedirect,
            },
          },
        };

        const treeSpy = spyOn(antiFeatureFlagGuard, 'buildTree').and.callThrough();

        const result$ = antiFeatureFlagGuard.activateRoute(nextData);
        result$.subscribe();

        expect(treeSpy).toHaveBeenCalledWith(expected);
      });
    });

    [
      { projectsFlag: true, nextData: { data: undefined }},
      { projectsFlag: false, nextData: { data: undefined }},
      { projectsFlag: true, nextData: { data: { antiFeatureFlagGuard: undefined } }},
      { projectsFlag: false, nextData: { data: { antiFeatureFlagGuard: undefined } }},
      { projectsFlag: true, nextData: { data: { antiFeatureFlagGuard: { name: undefined } } }},
      { projectsFlag: false, nextData: { data: { antiFeatureFlagGuard: { name: undefined } } }},
      {
        projectsFlag: true,
        nextData: { data: { antiFeatureFlagGuard: { useDefaultRedirect: undefined } } },
      },
      {
        projectsFlag: false,
        nextData: { data: { antiFeatureFlagGuard: { useDefaultRedirect: undefined } } },
      },
      {
        projectsFlag: true,
        nextData: { data: { antiFeatureFlagGuard: { redirectTo: undefined } } },
      },
      {
        projectsFlag: false,
        nextData: { data: { antiFeatureFlagGuard: { redirectTo: undefined } } },
      },
    ].forEach(({ projectsFlag, nextData }) => {
      it(`should return true if projects feature flag is ${projectsFlag} and the next data is missing, and provided feature flag is false`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureFlagData$ = of(<any>{
          TruEst_Flag42: false,
          TruEst_Projects: projectsFlag,
        });

        const result$ = antiFeatureFlagGuard.activateRoute(<any>nextData);
        const emits = [];
        result$.subscribe((e) => emits.push(e));

        expect(emits[0]).toEqual(true);
      });
    });
  });
});
