import { TestBed, inject } from '@angular/core/testing';
import { readFirst, hot } from '@nrwl/angular/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { FeatureFlagGuard } from './feature-flag.guard';
import { StateService } from '../../application-services/state.service';

describe('FeatureFlagGuard', () => {
  let featureFlagGuard: FeatureFlagGuard;

  class RouterStub {
    parseUrl(): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const stateService = <any>{
    getFeatureFlag() {},
    checkHideSystems() {}
  };

  beforeEach(() => {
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

  it('should activate for TruEst_Hide_Systems feature flag set on false', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlag: 'TruEst_Hide_Systems'
      }
    };
    spyOn(stateService, 'checkHideSystems').and.returnValue(hot('a|', { a: false }));

    const expected$ = hot('d|', { d: true });
    expect(featureFlagGuard.canActivate(next)).toBeObservable(expected$);
  });

  it('should not activate for TruEst_Hide_Systems feature flag set on true', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlag: 'TruEst_Hide_Systems'
      }
    };
    spyOn(stateService, 'checkHideSystems').and.returnValue(hot('a|', { a: true }));

    const expected$ = hot('d|', { d: 'TEST' });
    spyOn(featureFlagGuard, 'buildTree').and.callFake(() => expected$);
    expect(featureFlagGuard.canActivate(next)).toBeObservable(expected$);
  });

  it('should activate if the feature flag is set to true', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlag: 'featureFlag'
      }
    };
    spyOn(stateService, 'getFeatureFlag').and.returnValue(hot('a|', { a: true }));

    const expected$ = hot('d|', { d: true });
    expect(featureFlagGuard.canActivate(next)).toBeObservable(expected$);
  });

  it('should activate if the feature flag is set to false', () => {
    const stateService = TestBed.inject(StateService);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        featureFlag: ''
      }
    };
    spyOn(stateService, 'getFeatureFlag').and.returnValue(hot('a|', { a: false }));

    const expected$ = hot('d|', { d: 'TEST' });
    spyOn(featureFlagGuard, 'buildTree').and.callFake(() => expected$);
    expect(featureFlagGuard.canActivate(next)).toBeObservable(expected$);
  });
});
