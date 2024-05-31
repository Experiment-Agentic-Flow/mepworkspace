import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { AssembliesApiService } from './assemblies-api.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('AssembliesApiService', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const licenseFacadeStub = MockService(LicenseFacade, {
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

  describe('featureDevAssemblyItemsEnhancements$', () => {
    it('should provide the feature flag from license facade', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevAssemblyItemsEnhancements$ = of(true);
      licenseFacade.featureFlagData$ = of({ CT_AssemblyItemsEnhancements: true } as FeatureToggleData);
      const subject = TestBed.inject(AssembliesApiService);

      subject.featureDevAssemblyItemsEnhancements$.subscribe((featureFlag) => { expect(featureFlag).toBe(true); });
      
      subject.assemblyItemsEnhancements$.subscribe((featureFlag) => { expect(featureFlag).toBe(true); });
    });
  });
});