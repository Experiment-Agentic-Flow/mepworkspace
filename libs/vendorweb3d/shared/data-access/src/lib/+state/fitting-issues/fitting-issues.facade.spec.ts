import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dFittingIssuesFacade } from './fitting-issues.facade';
import * as FittingIssuesActions from './fitting-issues.actions';
import { FittingIssuesPartialState } from './fitting-issues.reducer';
import { provideMockActions } from '@ngrx/effects/testing';

describe('FittingIssuesFacade', () => {
  let actions$: ReplaySubject<number>;
  let store: MockStore<FittingIssuesPartialState>;
  let fittingIssuesFacade: Vendorweb3dFittingIssuesFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dFittingIssuesFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<FittingIssuesPartialState>;
    fittingIssuesFacade = TestBed.inject(Vendorweb3dFittingIssuesFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('General', () => {
    it('should be created', () => {
      expect(fittingIssuesFacade).toBeTruthy();
    });
  });

  describe('Fitting Issues', () => {
    it('should dispatch loadReportIssues action', () => {
      fittingIssuesFacade.loadReportIssues();
      expect(store.dispatch).toHaveBeenCalledWith(FittingIssuesActions.loadReportIssues());
    });

    it('should dispatch reportFittingIssueProductInfo action', () => {
      const productId = 1;
      const fileType = 'itm';
      fittingIssuesFacade.reportFittingIssueProductInfo(productId, fileType);
      expect(store.dispatch).toHaveBeenCalledWith(
        FittingIssuesActions.reportFittingIssueProductInfo({ productId, fileType })
      );
    });

    it('should dispatch reportFittingIssueProductInfo action', () => {
      const formData = new FormData();
      fittingIssuesFacade.reportFittingIssue(formData);
      expect(store.dispatch).toHaveBeenCalledWith(FittingIssuesActions.reportFittingIssue({ formData }));
    });
  });
});
