import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { CompanySetupFacade } from './company-setup.facade';
import { COMPANY_SETUP_FEATURE_KEY, CompanySetupState } from './company-setup.reducer';
import * as CompanySetupSelectors from './company-setup.selectors';

describe('CompanySetupFacade', () => {
  let companySetupFacade: CompanySetupFacade;
  let store: MockStore;
  const initialState = {
    [COMPANY_SETUP_FEATURE_KEY]: {
      costLibraryImportStatus: '',
      unitsImportStatus: '',
      importCompleted: false,
      showSpinner: false
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CompanySetupFacade,
        provideMockStore({ initialState })
      ]
    });

    companySetupFacade = TestBed.inject(CompanySetupFacade);
    store = TestBed.inject(MockStore);
  });

  afterEach(() => {
    store.resetSelectors();
  });

  describe('constructor', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(companySetupFacade).toBeTruthy();
    });
  });

  describe('selectShowSpinner$', () => {
    it('should return the showSpinner value from the store', () => {
      // Setup the mock selector
      store.overrideSelector(
        CompanySetupSelectors.selectShowSpinner,
        true
      );

      companySetupFacade.selectShowSpinner$.subscribe(value => {
        expect(value).toBe(true);
      });
    });
  });
});
