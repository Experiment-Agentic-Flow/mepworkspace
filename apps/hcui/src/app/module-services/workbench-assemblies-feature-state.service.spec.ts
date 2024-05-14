import { TestBed } from '@angular/core/testing';

import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';

import { WorkbenchAssembliesFeatureStateService } from './workbench-assemblies-feature-state.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';

describe('WorkbenchAssembliesFeatureStateService', () => {
  let licenseFacade: LicenseFacade;
  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade);
    licenseFacade.featureFlagData$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [
        WorkbenchAssembliesFeatureStateService,
        { provide: LicenseFacade, useValue: licenseFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(WorkbenchAssembliesFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('featureFlag_CT_TrimbleCreatorReplacement$', () => {
    it('should provide the CT_TrimbleCreatorReplacement', () => {
      licenseFacade.featureFlagData$ = hot('a', { a: { CT_TrimbleCreatorReplacement: true } });
      const subject = TestBed.inject(WorkbenchAssembliesFeatureStateService);

      expect(subject.featureFlag_CT_TrimbleCreatorReplacement$).toBeObservable(hot('a', { a: true }));
    });
  });
});