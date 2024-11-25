import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SxmobileQuickListFacade } from './quick-list.facade';
import { QuickListPartialState } from './quick-list.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as QuickListActions from './quick-list.actions';
import { CreateRequisitionRequest, ProcurementProject, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { CUSTOM_ITEM, MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/projects/feature';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<QuickListPartialState>;
  let quickListFacade: SxmobileQuickListFacade;

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      managerName: 'Tom Green',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  const mockPurchaseLists: PurchaseList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
      description: 'A collection of office supplies including pens, notepads, and staplers.',
    },
  ];

  const mockRequisitionPayload: CreateRequisitionRequest = {
    projectId: '1',
    requisitionName: 'test requisition name',
    items: MOCK_PURCHASE_LIST_ITEMS,
    needByDate: new Date().toISOString(),
    comment: 'test comment',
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

  describe('updateQuickListItemName', () => {
    it('should dispatch a updateQuickListItemName action', () => {
      const projectsFacade = TestBed.inject(SxmobileQuickListFacade);
      projectsFacade.updateCustomQuickListItemName('projectId', CUSTOM_ITEM, 'name');

      expect(store.dispatch).toHaveBeenCalledWith(
        QuickListActions.updateCustomQuickListItemName({
          projectId: 'projectId',
          productItem: CUSTOM_ITEM,
          name: 'name',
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
