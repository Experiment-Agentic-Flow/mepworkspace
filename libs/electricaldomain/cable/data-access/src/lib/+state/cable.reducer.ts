import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as CableActions from './cable.actions';
import { CableEntity } from './cable.models';

export const CABLE_FEATURE_KEY = 'cable';

export interface CableState extends EntityState<CableEntity> {
  selectedId?: string | number; // which Cable record has been selected
  loaded: boolean; // has the Cable list been loaded
  error?: string | null; // last known error (if any)
  cableEntity?: CableEntity
}

export interface CablePartialState {
  readonly [CABLE_FEATURE_KEY]: CableState;
}

export const cableAdapter: EntityAdapter<CableEntity> = createEntityAdapter<CableEntity>();

export const initialCableState: CableState = cableAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const reducer = createReducer(
  initialCableState,
  on(CableActions.initCable, (state) => ({ ...state, loaded: false, error: null })),
  on(CableActions.loadCableSuccess, (state, { cable }) => cableAdapter.setAll(cable, { ...state, loaded: true })),
  on(CableActions.loadCableFailure, (state, { error }) => ({ ...state, error })),

  on(CableActions.getCableOptions, (state) => ({...state, loaded: false, error: null}) ),
  on(CableActions.getCableOptionsSuccess,(state, {cable}) =>({...state, 
    loaded: true,
    cableEntity: cable
    })),
  on(CableActions.getCableOptionsFailure, (state, {error}) => ({...state, error, loaded: true})),

  on(CableActions.getCableEuroClassificationOptions, (state) => ({...state, loaded: false, error: null}) ),
  on(CableActions.getCableEuroClassificationOptionsSuccess,(state, {cableEuroClassificationOptions}) =>({...state, 
    loaded: true, 
    cableEntity: 
      {...state.cableEntity, 
        options : 
        {...state.cableEntity?.options, cableEuroClassificationOptions: cableEuroClassificationOptions
        }
      }
    })),
  on(CableActions.getCableEuroClassificationOptionsFailure, (state, {error}) => ({...state, error, loaded: true})),

  on(CableActions.setCableEuroClassification, (state, {cableEuroClassification}) =>({...state, 
    cableEntity: 
      {...state.cableEntity,
        currentState: 
        {...state.cableEntity?.currentState, cableEuroClassification: cableEuroClassification
        }
      }
    })),
  
);

export function cableReducer(state: CableState | undefined, action: Action) {
  return reducer(state, action);
}
