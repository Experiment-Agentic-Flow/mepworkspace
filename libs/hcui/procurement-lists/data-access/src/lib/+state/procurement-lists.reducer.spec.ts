import { createAction } from '@ngrx/store';
import { ProcurementListsActionTypes } from './procurement-lists.actions';
import { procurementListsReducer, ProcurementListsState } from './procurement-lists.reducer';

describe('ProcurementLists Reducer', () => {
  let initialState: ProcurementListsState;

  beforeEach(() => {
    initialState = {
      isPanelOpen: false,
    };
  });

  it('closePanel - should update status of isPanelOpen on false', () => {
    const closePanelProcurementListsOrderAction = createAction(ProcurementListsActionTypes.CloseSliderPanel);
    initialState.isPanelOpen = true;

    const newState = procurementListsReducer(initialState, closePanelProcurementListsOrderAction);

    expect(newState).toEqual({...initialState, isPanelOpen: false});
  });

  it('openPanel - should update status of isPanelOpen on true', () => {
    const openPanelProcurementListsOrderAction = createAction(ProcurementListsActionTypes.OpenSliderPanel);
    initialState.isPanelOpen = false;

    const newState = procurementListsReducer(initialState, openPanelProcurementListsOrderAction);

    expect(newState).toEqual({...initialState, isPanelOpen: true});
  });

});
