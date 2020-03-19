import { ModalAction, ModalActionTypes } from './modal.actions';

export const MODAL_FEATURE_KEY = 'modal';

/**
 * Interface for the 'Modal' data used in
 *  - ModalState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface ModalState {
  list: Entity[]; // list of Modal; analogous to a sql normalized table
  selectedId?: string | number; // which Modal record has been selected
  loaded: boolean; // has the Modal list been loaded
  error?: any; // last none error (if any)
}

export interface ModalPartialState {
  readonly [MODAL_FEATURE_KEY]: ModalState;
}

export const initialState: ModalState = {
  list: [],
  loaded: false
};

export function reducer(state: ModalState = initialState, action: ModalAction): ModalState {
  switch (action.type) {
    case ModalActionTypes.ModalLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}
