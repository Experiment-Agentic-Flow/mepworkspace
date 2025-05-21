import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SxmobileQuickListFacade } from './quick-list.facade';
import { QuickListPartialState } from './quick-list.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as QuickListActions from './quick-list.actions';
import { CreateRequisitionRequest, CUSTOM_ITEM, MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/shared/model';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<QuickListPartialState>;
  let quickListFacade: SxmobileQuickListFacade;

  const mockRequisitionPayload: CreateRequisitionRequest = {
    projectId: '1',
    requisitionName: 'test requisition name',
    items: MOCK_PURCHASE_LIST_ITEMS,
    needByDate: new Date().toISOString(),
    comment: 'test comment',
    deliveryAddressId: 'deliveryAddressId'
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [SxmobileQuickListFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<QuickListPartialState>;
    quickListFacade = TestBed.inject(SxmobileQuickListFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
    expect(projectsFacade).toBeTruthy();
  });

  describe('setActiveQuickList', () => {
    it('should dispatch a setActiveQuickList action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.setActiveQuickList('123');

      expect(store.dispatch).toHaveBeenCalledWith(QuickListActions.setActiveQuickList({ activeQuickList: '123' }));
    });
  });

  describe('resetActiveQuickList', () => {
    it('should dispatch a resetActiveQuickList action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.resetActiveQuickList();

      expect(store.dispatch).toHaveBeenCalledWith(QuickListActions.resetActiveQuickList());
    });
  });

  describe('addToQuickList', () => {
    it('should dispatch a addToQuickList action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.addToQuickList('projectId', MOCK_PURCHASE_LIST_ITEMS[0]);

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.addToQuickList({ projectId: 'projectId', productItem: MOCK_PURCHASE_LIST_ITEMS[0] })
      );
    });
  });

  describe('removeFromQuickList', () => {
    it('should dispatch a removeFromQuickList action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.removeFromQuickList('projectId', MOCK_PURCHASE_LIST_ITEMS[0].id);

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.removeFromQuickList({ projectId: 'projectId', productId: MOCK_PURCHASE_LIST_ITEMS[0].id })
      );
    });
  });

  describe('changeProductQuantity', () => {
    it('should dispatch a changeProductQuantity action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.changeProductQuantity('projectId', MOCK_PURCHASE_LIST_ITEMS[0].id, 2);

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.changeProductQuantity({
          projectId: 'projectId',
          productId: MOCK_PURCHASE_LIST_ITEMS[0].id,
          quantity: 2,
        })
      );
    });
  });

  describe('addQuickListItemComment', () => {
    it('should dispatch a addQuickListItemComment action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.addQuickListItemComment('projectId', MOCK_PURCHASE_LIST_ITEMS[0], 'test comment');

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.addQuickListItemComment({
          projectId: 'projectId',
          productItem: MOCK_PURCHASE_LIST_ITEMS[0],
          comment: 'test comment',
        })
      );
    });
  });

  describe('updateQuickListComment', () => {
    it('should dispatch a updateQuickListComment action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.updateQuickListComment('projectId', 'test comment');

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.updateQuickListComment({
          projectId: 'projectId',
          comment: 'test comment',
        })
      );
    });
  });

  describe('removeQuickListItemComment', () => {
    it('should dispatch a removeQuickListItemComment action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.removeQuickListItemComment('projectId', MOCK_PURCHASE_LIST_ITEMS[0]);

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.removeQuickListItemComment({
          projectId: 'projectId',
          productItem: MOCK_PURCHASE_LIST_ITEMS[0]
        })
      );
    });
  });

  describe('updateQuickListDate', () => {
    it('should dispatch a updateQuickListDate action', () => {
      const timestamp = new Date().getTime();
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.updateQuickListDate('projectId', timestamp);

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.updateQuickListDate({
          projectId: 'projectId',
          date: timestamp,
        })
      );
    });
  });

  describe('updateQuickListItemDescription', () => {
    it('should dispatch a updateQuickListItemDescription action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.updateCustomQuickListItemDescription('projectId', CUSTOM_ITEM, 'description');

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.updateCustomQuickListItemDescription({
        QuickListActions.updateCustomQuickListItemDescription({
          projectId: 'projectId',
          productItem: CUSTOM_ITEM,
          description: 'description',
        })
      );
    });
  });

  describe('submitQuickList', () => {
    it('should dispatch a submitQuickList action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.submitQuickList(mockRequisitionPayload);

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.submitQuickList({
          requisitionPayload: mockRequisitionPayload,
        })
      );
    });
  });

  describe('updateQuickListDeliveryAddress', () => {
    it('should dispatch a updateQuickListDeliveryAddress action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      const mockAddress = 'address';

      projectsFacade.updateQuickListDeliveryAddress('projectId', mockAddress);

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.updateQuickListDeliveryAddress({
          projectId: 'projectId',
          address: mockAddress,
        })
      );
    });
  });

  describe('updateRequisitionName', () => {
    it('should dispatch a updateRequisitionName action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);

      projectsFacade.updateRequisitionName('1', 'test');

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.updateRequisitionName({
          projectId: '1',
          name: 'test',
        })
      );
    });
  });
});
