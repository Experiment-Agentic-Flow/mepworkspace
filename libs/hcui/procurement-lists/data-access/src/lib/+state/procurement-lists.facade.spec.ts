import { procurementListsQuery } from './procurement-lists.selectors';
import { ProcurementListsFacade } from './procurement-lists.facade';
import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ProcurementListsState } from './procurement-lists.reducer';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import * as ProcurementListsAction from './procurement-lists.actions';

describe('ProcurementLists Facade', () => {
  const initialState: ProcurementListsState = {
    isPanelOpen: false,
  };
  let store: MockStore<ProcurementListsState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ProcurementListsFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<ProcurementListsState>;
  });

  it('isPanelOpen$ should return the status of the panel', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === procurementListsQuery.getStatusPanel) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new ProcurementListsFacade(store);
    let panelIsOpenStatus = false;

    facade.isPanelOpen$.subscribe((receivedPanelIsOpenStatus) => (panelIsOpenStatus = receivedPanelIsOpenStatus));

    expect(panelIsOpenStatus).toEqual(true);
  });

  it('openSliderPanel() should dispatch a OpenPanel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const facade = new ProcurementListsFacade(store);

    facade.openSliderPanel();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ProcurementListsAction.openPanel());
  });

  it('closeSliderPanel() should dispatch a ClosePanel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const facade = new ProcurementListsFacade(store);

    facade.closeSliderPanel();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ProcurementListsAction.closePanel());
  });

  it('loadPurchaseOrders() should dispatch a LoadPurchaseOrders action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const facade = new ProcurementListsFacade(store);

    facade.loadPurchaseOrders();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ProcurementListsAction.loadPurchaseOrders());
  });
});
