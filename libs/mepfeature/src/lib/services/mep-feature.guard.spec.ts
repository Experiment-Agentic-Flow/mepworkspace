import { TestBed, inject } from '@angular/core/testing';
import { hot } from '@nrwl/nx/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { MepFeatureApi} from './../publicapi/MepFeatureApi';
import { MepFeatureGuard } from './mep-feature.guard';
import { MepFeatureService } from './rest-feature.service';

describe('MepFeatureGuard', () => {
  let gguard: MepFeatureGuard;

  class RouterStub {
    parseUrl(url: string) : Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const featureAPI: MepFeatureService = <any> {
    fetchFeatureFlags() {},
    get featureFlagsAcquired$() {return;},
  }

  const appApi: MepFeatureApi = <any> {
    get sessionAcquired$() {return;},
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepFeatureGuard,
        { provide: MepFeatureApi, useFactory: () => appApi }, 
        { provide: MepFeatureService, useFactory: () => featureAPI }
      ]
    });
    gguard = TestBed.get(MepFeatureGuard);
  });

  it('should ...', inject([MepFeatureGuard], (guard: MepFeatureGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should wait for flags', async () => {
    const testFacade = TestBed.get(MepFeatureService);
    spyOnProperty(testFacade, 'featureFlagsAcquired$').and.returnValue( hot('ek', {e: false, k: true})  );

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForFlags()).toBeObservable(expected$);
  });

  it('should wait for session', async () => {
    const testFacade = TestBed.get(MepFeatureApi);
    const mepFeature = TestBed.get(MepFeatureService);

    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('ek', {e: false, k: true}) );
    spyOn(mepFeature, 'fetchFeatureFlags').and.callFake( () => {});
    
    const expected$ = hot('-d', { d: true });

    spyOn(gguard, 'waitForFlags').and.returnValue( expected$ );

    expect(gguard.waitForSession()).toBeObservable(expected$);
  } );

  
});
