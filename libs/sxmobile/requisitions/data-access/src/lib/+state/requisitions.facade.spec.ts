import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as RequisitionsActions from './requisitions.actions';
import { RequisitionStatuses } from "@hcworkspace/sxmobile/requisitions/model";
import { SxmobileRequisitionsFacade } from "@hcworkspace/sxmobile/requisitions/data-access";
import { RequisitionsPartialState } from "./requisitions.reducer";


describe('SxmobileRequisitionsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<RequisitionsPartialState>;
  let requisitionsFacade: SxmobileRequisitionsFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [SxmobileRequisitionsFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<RequisitionsPartialState>;
    requisitionsFacade = TestBed.inject(SxmobileRequisitionsFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const requisitionsFacade = TestBed.inject(SxmobileRequisitionsFacade);
    expect(requisitionsFacade).toBeTruthy();
  });

  describe('loadRequisitions', () => {
    it('should dispatch a loadRequisitions action', () => {
      const requisitionsFacade = TestBed.inject(SxmobileRequisitionsFacade);

      requisitionsFacade.loadRequisitions(RequisitionStatuses.Rejected, 1, 1);

      expect(store.dispatch).toHaveBeenCalledWith(
        RequisitionsActions.loadRequisitions({
          status: RequisitionStatuses.Rejected,
          pageSize: 1,
          pageNumber: 1,
        })
      );
    });
  });
});
