import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { AssembliesApiService } from './assemblies-api.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';

describe('AssembliesApiService', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const licenseFacadeStub = MockService(LicenseFacade, {
      featureDevTrimbleCreatorReplacement$: of(false),
      featureDevAssemblyItemsEnhancements$: of(false)
    });
    TestBed.configureTestingModule({
      providers: [
        AssembliesApiService,
        provideMockStore({}), 
        provideMockActions(() => actions$),
        { provide: LicenseFacade, useValue: licenseFacadeStub },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('featureDevTrimbleCreatorReplacement$', () => {
    it('should provide the feature flag from license facade', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevTrimbleCreatorReplacement$ = of(true);
      const subject = TestBed.inject(AssembliesApiService);

      subject.featureDevTrimbleCreatorReplacement$.subscribe((featureFlag) => { expect(featureFlag).toBe(true); });
    });
  });

  describe('featureDevAssemblyItemsEnhancements$', () => {
    it('should provide the feature flag from license facade', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevAssemblyItemsEnhancements$ = of(true);
      const subject = TestBed.inject(AssembliesApiService);

      subject.featureDevAssemblyItemsEnhancements$.subscribe((featureFlag) => { expect(featureFlag).toBe(true); });
    });
  });
});
