import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as CableActions from './cable.actions';
import { CableEntity } from './cable.models';

export const CABLE_FEATURE_KEY = 'cable';

export interface CableState extends EntityState<CableEntity> {
  selectedId?: string | number; // which Cable record has been selected
  loaded: boolean; // has the Cable list been loaded
  error?: string | null; // last known error (if any)

  // TODO: we may need to get rid of this, and use the cableAdapter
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
  on(CableActions.getCableOptionsSuccess, (state, {cable}) =>({...state, 
    loaded: true,
    cableEntity: cable
    })),
  on(CableActions.getCableOptionsFailure, (state, {error}) => ({...state, error, loaded: true})),

  // For the getCableEuroClassificationOptions action, we don't initially set the "loaded" member to false
  // and then set it to true when the action is successful, because this action is called inside the "cable-euro-class" component
  // and we don't want this component to call its constructor every time it calls the getCableEuroClassificationOptions action. 
  on(CableActions.getCableEuroClassificationOptions, (state) => ({...state, error: null}) ),
  on(CableActions.getCableEuroClassificationOptionsSuccess, (state, {cableEuroClassificationOptions}) =>({...state,
    cableEntity: 
      {...state.cableEntity, 
        options : 
        {...state.cableEntity?.options, euroClassification: cableEuroClassificationOptions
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
