import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as RequisitionsActions from './requisitions.actions';
import { RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { RequisitionsPartialState } from './requisitions.reducer';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { requisitionTabsConst } from '@hcworkspace/sxmobile/shared/model';

describe('SxmobileRequisitionsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<RequisitionsPartialState>;
  let requisitionsFacade: SxmobileRequisitionsFacade;
  const mockBreadcrumbs = [
    {
      id: 'test-id-1',
      name: 'test-name-1',
      path: 'test-path-1',
    },
    {
      id: 'test-id-2',
      name: 'test-name-2',
      path: 'test-path-2',
    },
  ] as Breadcrumb[];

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

  describe('loadRequisitionById', () => {
    it('should dispatch a loadRequisitionById action', () => {
      const requisitionsFacade = TestBed.inject(SxmobileRequisitionsFacade);

      requisitionsFacade.loadRequisitionById('1');

      expect(store.dispatch).toHaveBeenCalledWith(
        RequisitionsActions.loadRequisitionById({
          id: '1',
        })
      );
    });
  });

  describe('setRequisitionBreadcrumbs', () => {
    it('should dispatch a setRequisitionBreadcrumbs action', () => {
      const requisitionsFacade = TestBed.inject(SxmobileRequisitionsFacade);

      requisitionsFacade.setRequisitionBreadcrumbs(mockBreadcrumbs);

      expect(store.dispatch).toHaveBeenCalledWith(
        RequisitionsActions.setRequisitionBreadcrumbs({ requisitionBreadcrumbs: mockBreadcrumbs })
      );
    });
  });

  describe('addNewBreadcrumb', () => {
    it('should dispatch a addNewBreadcrumb action', () => {
      const requisitionsFacade = TestBed.inject(SxmobileRequisitionsFacade);

      requisitionsFacade.addNewBreadcrumb(mockBreadcrumbs[0]);

      expect(store.dispatch).toHaveBeenCalledWith(
        RequisitionsActions.addNewBreadcrumb({ requisitionBreadcrumbs: mockBreadcrumbs[0] })
      );
    });
  });

  describe('requisitionBreadcrumbsChanged', () => {
    it('should dispatch an action to change breadcrumbs', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(SxmobileRequisitionsFacade);
      subject.requisitionBreadcrumbsChanged(2);

      expect(storeMock.dispatch).toHaveBeenCalledWith(RequisitionsActions.requisitionBreadcrumbsChanged({ index: 2 }));
    });
  });

  describe('setSelectedRequisitionId', () => {
    it('should dispatch a setSelectedRequisitionId action', () => {
      const requisitionsFacade = TestBed.inject(SxmobileRequisitionsFacade);

      requisitionsFacade.setSelectedRequisitionId('1');

      expect(store.dispatch).toHaveBeenCalledWith(RequisitionsActions.setSelectedRequisitionId({ requisitionId: '1' }));
    });
  });

  describe('resetRequisitionDetails', () => {
    it('should dispatch a resetRequisitionDetails action', () => {
      const requisitionsFacade = TestBed.inject(SxmobileRequisitionsFacade);

      requisitionsFacade.resetRequisitionDetails();

      expect(store.dispatch).toHaveBeenCalledWith(RequisitionsActions.resetRequisitionDetails());
    });
  });

  describe('setActiveTabId', () => {
    it('should dispatch a setActiveTabId action', () => {
      const requisitionsFacade = TestBed.inject(SxmobileRequisitionsFacade);

      requisitionsFacade.setActiveTabId(requisitionTabsConst.Submitted.id);

      expect(store.dispatch).toHaveBeenCalledWith(
        RequisitionsActions.setActiveTabId({ tabId: requisitionTabsConst.Submitted.id })
      );
    });
  });
});
