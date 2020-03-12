import { TestBed, inject } from '@angular/core/testing';
import { hot } from '@nrwl/nx/testing';
import { Router } from '@angular/router';
import { MepFeatureApi } from './../publicapi/MepFeatureApi';
import { MepFeatureGuard } from './mep-feature.guard';
import { MepFeatureService } from './rest-feature.service';

describe('MepFeatureGuard', () => {
  let gguard: MepFeatureGuard;

  const routerStub: Router = <any>{
    navigate: () => {}
  };

  const featureAPI: MepFeatureService = <any>{
    fetchFeatureFlagsByGroup() {},
    get featureFlagsAcquired$() {
      return;
    }
  };

  const appApi: MepFeatureApi = <any>{
    get sessionAcquired$() {
      return;
    },
    get region$() {
      return;
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MepFeatureGuard,
        { provide: MepFeatureApi, useFactory: () => appApi },
        { provide: MepFeatureService, useFactory: () => featureAPI },
        { provide: Router, useValue: routerStub }
      ]
    });
    gguard = TestBed.get(MepFeatureGuard);
  });

  it('should ...', inject([MepFeatureGuard], (guard: MepFeatureGuard) => {
    expect(guard).toBeTruthy();
  }));

  // it('should wait for flags', async () => {
  //   const testFacade = TestBed.get(MepFeatureService);
  //   spyOnProperty(testFacade, 'featureFlagsAcquired$').and.returnValue(hot('ek', { e: false, k: true }));

  //   const expected$ = hot('-d', { d: true });
  //   expect(gguard.waitForFlags()).toBeObservable(expected$);
  // });

  // it('should wait for session and region', async () => {
  //   const testFacade = TestBed.get(MepFeatureApi);
  //   const mepFeature = TestBed.get(MepFeatureService);

  //   spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('ek', { e: false, k: true }));
  //   spyOnProperty(testFacade, 'region$').and.returnValue(hot('a', { a: 'UK' }));
  //   spyOn(mepFeature, 'fetchFeatureFlagsByGroup').and.callFake(() => {});

  //   const expected$ = hot('-d', { d: true });

  //   spyOn(gguard, 'waitForFlags').and.returnValue(expected$);

  //   expect(gguard.waitForSessionAndRegion()).toBeObservable(expected$);
  // });

  // it('should wait for session and region and navigate to region page when region is not set', async () => {
  //   const testFacade = TestBed.get(MepFeatureApi);
  //   const mepFeature = TestBed.get(MepFeatureService);
  //   const router = TestBed.get(Router);

  //   spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('ek', { e: false, k: true }));
  //   spyOnProperty(testFacade, 'region$').and.returnValue(hot('a', { a: '' }));
  //   spyOn(mepFeature, 'fetchFeatureFlagsByGroup').and.callFake(() => {});
  //   const spyOnNavigate = spyOn(router, 'navigate');

  //   const expected$ = hot('-d', { d: false });

  //   expect(gguard.waitForSessionAndRegion()).toBeObservable(expected$);
  //   expect(spyOnNavigate).toHaveBeenCalledWith(['region']);
  // });
});
