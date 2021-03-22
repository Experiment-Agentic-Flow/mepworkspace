import { createAction } from '@ngrx/store';
import { ProcurmentListsActionTypes } from './procurment-lists.actions';
import { procurmentListsReducer, ProcurmentListsState } from './procurment-lists.reducer';

describe('ProcurmentLists Reducer', () => {
  let initialState: ProcurmentListsState;

  beforeEach(() => {
    initialState = {
      isPanelOpen: false,
    };
  });

  it('closePanel - should update status of isPanelOpen on false', () => {
    const closePanelProcurmentListsOrderAction = createAction(ProcurmentListsActionTypes.CloseSliderPanel);
    initialState.isPanelOpen = true;

    const newState = procurmentListsReducer(initialState, closePanelProcurmentListsOrderAction);

    expect(newState).toEqual({...initialState, isPanelOpen: false});
  });

  it('openPanel - should update status of isPanelOpen on true', () => {
    const openPanelProcurmentListsOrderAction = createAction(ProcurmentListsActionTypes.OpenSliderPanel);
    initialState.isPanelOpen = false;

    const newState = procurmentListsReducer(initialState, openPanelProcurmentListsOrderAction);

    expect(newState).toEqual({...initialState, isPanelOpen: true});
  });

});
