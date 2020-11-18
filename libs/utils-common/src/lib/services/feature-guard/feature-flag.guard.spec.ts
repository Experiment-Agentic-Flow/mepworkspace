import { TestBed, inject } from '@angular/core/testing';
import { readFirst, hot } from '@nrwl/angular/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { EMPTY, Observable, of } from 'rxjs';
import { FeatureFlagGuard } from './feature-flag.guard';
import { StateService } from '../../application-services/state.service';
import { using } from 'jasmine-test-cases';

describe('FeatureFlagGuard', () => {
  let featureFlagGuard: FeatureFlagGuard;

  class RouterStub {
    parseUrl(): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const stateService: StateService = <any>{
    featureFlagData$: EMPTY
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
        featureFlagGuard: { name: 'TruEst_flagName', redirectTo: 'estimates' }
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

  using
    .cases([
      {
        data: undefined
      },
      {
        data: {
          featureFlagGuard: undefined
        }
      },
      {
        data: {
          featureFlagGuard: { name: undefined, redirectTo: 'estimates' }
        }
      },
      {
        data: {
          featureFlagGuard: { name: 'TruEst_flagName', redirectTo: undefined }
        }
      },
      {
        data: {
          featureFlagGuard: { name: undefined, redirectTo: undefined }
        }
      }
    ])
    .it(
      'canActivateChild should NOT activate the route when next data is undefined',
      (next: ActivatedRouteSnapshot) => {
        const stateService = TestBed.inject(StateService);
        stateService.featureFlagData$ = of(<any>{
          featureFlag: true
        });
        const expected$ = hot('d|', { d: undefined });

        spyOn(featureFlagGuard, 'buildTree').and.callFake(() => expected$);
        expect(featureFlagGuard.canActivateChild(next)).toBeObservable(expected$);
      }
    );
});
