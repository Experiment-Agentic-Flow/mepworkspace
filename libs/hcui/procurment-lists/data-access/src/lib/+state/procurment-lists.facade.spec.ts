import { procurmentListsQuery } from './procurment-lists.selectors';
import { ProcurmentListsFacade } from './procurment-lists.facade';
import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ProcurmentListsState } from './procurment-lists.reducer';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import * as ProcurmentListsAction from './procurment-lists.actions';

describe('ProcurmentLists Facade', () => {
  const initialState: ProcurmentListsState = {
    isPanelOpen: false,
  };
  let store: MockStore<ProcurmentListsState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ProcurmentListsFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<ProcurmentListsState>;
  });

  it('isPanelOpen$ should return the status of the panel', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === procurmentListsQuery.getStatusPanel) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new ProcurmentListsFacade(store);
    let panelIsOpenStatus = false;

    facade.isPanelOpen$.subscribe((receivedPanelIsOpenStatus) => (panelIsOpenStatus = receivedPanelIsOpenStatus));

    expect(panelIsOpenStatus).toEqual(true);
  });

  it('openSliderPanel() should dispatch a OpenPanel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const facade = new ProcurmentListsFacade(store);

    facade.openSliderPanel();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ProcurmentListsAction.openPanel());
  });

  it('closeSliderPanel() should dispatch a OpenPanel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const facade = new ProcurmentListsFacade(store);

    facade.closeSliderPanel();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ProcurmentListsAction.closePanel());
  });
});
