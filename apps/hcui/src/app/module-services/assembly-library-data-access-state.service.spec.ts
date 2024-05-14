import { TestBed } from '@angular/core/testing';

import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';

import { AssemblyLibraryDataAccessStateService } from './assembly-library-data-access-state.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';

describe('AssemblyLibraryDataAccessStateService', () => {
  let licenseFacade: LicenseFacade;
  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade);
    licenseFacade.featureFlagData$ = EMPTY;


    TestBed.configureTestingModule({
      providers: [
        AssemblyLibraryDataAccessStateService,
        { provide: LicenseFacade, useValue: licenseFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssemblyLibraryDataAccessStateService);
    expect(subject).toBeTruthy();
  });

  describe('featureFlag_CT_TrimbleCreatorReplacement$', () => {
    it('should provide the CT_TrimbleCreatorReplacement', () => {
      licenseFacade.featureFlagData$ = hot('a', { a: { CT_TrimbleCreatorReplacement: true } });
      const subject = TestBed.inject(AssemblyLibraryDataAccessStateService);

      expect(subject.featureFlag_CT_TrimbleCreatorReplacement$).toBeObservable(hot('a', { a: true }));
    });
  });
});