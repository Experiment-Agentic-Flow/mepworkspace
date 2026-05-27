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
    it('should emit true when selectShowSpinner selector returns true', (done) => {
      store.overrideSelector(CompanySetupSelectors.selectShowSpinner, true);
      store.refreshState();

      companySetupFacade.selectShowSpinner$.subscribe(value => {
        expect(value).toBeTrue();
        done();
      });
    });

    it('should emit false when selectShowSpinner selector returns false', (done) => {
      store.overrideSelector(CompanySetupSelectors.selectShowSpinner, false);
      store.refreshState();

      companySetupFacade.selectShowSpinner$.subscribe(value => {
        expect(value).toBeFalse();
        done();
      });
    });

    it('should emit false when using the default initial state', (done) => {
      companySetupFacade.selectShowSpinner$.subscribe(value => {
        expect(value).toBeFalse();
        done();
      });
    });
  });
});
