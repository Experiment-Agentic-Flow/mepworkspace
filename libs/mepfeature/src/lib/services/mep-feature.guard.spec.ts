import { MepLicenseApi } from '@hcworkspace/meplicense';
import { TestBed, inject } from '@angular/core/testing';
import { hot, readFirst } from '@nrwl/nx/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { MepFeatureApi} from './../publicapi/MepFeatureApi';
import { MepFeatureGuard } from './mep-feature.guard';

describe('MepFeatureGuard', () => {
  let gguard: MepFeatureGuard;

  class RouterStub {
    parseUrl(url: string) : Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const appApi: MepFeatureApi = <any> {

    fetchFeatureFlags() {},
    get featureFlagsAcquired$() {return;},
    get sessionAcquired$() {return;},


  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepFeatureGuard,
        { provide: MepFeatureApi, useFactory: () => appApi }, 
        { provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(MepFeatureGuard);
  });

  it('should ...', inject([MepFeatureGuard], (guard: MepFeatureGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should wait for flags', async () => {
    const testFacade = TestBed.get(MepFeatureApi);
    spyOnProperty(testFacade, 'featureFlagsAcquired$').and.returnValue( hot('ek', {e: false, k: true})  );

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForFlags()).toBeObservable(expected$);
  });

  it('should wait for session', async () => {
    const testFacade = TestBed.get(MepFeatureApi);

    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('ek', {e: false, k: true}) );
    spyOn(testFacade, 'fetchFeatureFlags').and.callFake( () => {});
    
    const expected$ = hot('-d', { d: true });

    spyOn(gguard, 'waitForFlags').and.returnValue( expected$ );

    expect(gguard.waitForSession()).toBeObservable(expected$);
  } );

  
});
