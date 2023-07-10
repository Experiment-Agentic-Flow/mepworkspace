import { createReducer, on, Action } from '@ngrx/store';

import * as CableActions from './cable.actions';
import { CableEntity } from './cable.models';

export const CABLE_FEATURE_KEY = 'cable';

export interface CableState extends CableEntity {
  projectId?: string| undefined;
  cableId?: string | undefined;
  loaded: boolean; // has the Cable list been loaded
  error?: string | null; // last known error (if any)
  cableEntity?: CableEntity
}

export interface CablePartialState {
  readonly [CABLE_FEATURE_KEY]: CableState;
}

export const initialCableState: CableState = {
  // set initial required properties
  loaded: false,
};

const reducer = createReducer(
initialCableState,

on(CableActions.getCableOptions, (state) => ({...state, loaded: false, error: null})),
on(CableActions.getCableOptionsSuccess, (state, {projectId, cableId, cable}) => ({...state,
  projectId: projectId, 
  cableId: cableId,  
  loaded: true,
  cableEntity: cable
  })),
on(CableActions.getCableOptionsFailure, (state, {error}) => ({...state, error, loaded: true})),

on(CableActions.updateCableOptions, (state) => ({...state, loaded: false, error: null})),
on(CableActions.updateCableOptionsSuccess, (state, {cable}) => ({...state,
  loaded: true,
  cableEntity: cable
  })),
on(CableActions.updateCableOptionsFailure, (state, {error}) => ({...state, error, loaded: true})),

on(CableActions.applyCableChanges, (state) => ({...state, loaded: false, error: null})),
on(CableActions.applyCableChangesSuccess,(state, {applyResponse}) => ({...state, 
  loaded: true, 
  applySuccess: applyResponse.success,
  applyErrors: applyResponse.errors})),
on(CableActions.applyCableChangesFailure, (state, {error}) => ({...state, error: error, loaded: true})),




// For the getCableEuroClassificationOptions action, we don't initially set the "loaded" member to false
// and then set it to true when the action is successful, because this action is called inside the "cable-euro-class" component
// and we don't want this component to call its constructor every time it calls the getCableEuroClassificationOptions action. 
on(CableActions.getCableEuroClassificationOptions, (state) => ({...state, error: null})),
on(CableActions.getCableEuroClassificationOptionsSuccess, (state, {cableEuroClassificationOptions}) => ({...state,
  cableEntity: 
    {...state.cableEntity, 
      options : 
      {...state.cableEntity?.options, euroClassification: cableEuroClassificationOptions,
        cableLength: { ...state.cableEntity?.options?.cableLength! }
      }
    }
  })),
on(CableActions.getCableEuroClassificationOptionsFailure, (state, {error}) => ({...state, error, loaded: true})),




on(CableActions.setCableType, (state, {cableType}) => ({...state, 
  cableEntity: 
    {...state.cableEntity,
      currentState: 
      {...state.cableEntity?.currentState, cableType: cableType
      }
    }
  })),

on(CableActions.setCableEuroClassification, (state, {cableEuroClassification}) => ({...state, 
  cableEntity: 
    {...state.cableEntity,
      currentState: 
      {...state.cableEntity?.currentState, euroClassification: cableEuroClassification
      }
    }
  })),

on(CableActions.setInstallationMethod, (state, {installationMethod}) => ({...state, 
  cableEntity: 
    {...state.cableEntity,
      currentState: 
      {...state.cableEntity?.currentState, installationMethod: installationMethod
      }
    }
  })),
  on(CableActions.setCableLength, (state, { cableLength }) => ({...state, 
    cableEntity: 
      {...state.cableEntity,
        currentState: 
        {...state.cableEntity?.currentState, cableLength: cableLength
        }
      }
    })),
);

export function cableReducer(state: CableState | undefined, action: Action) {
  return reducer(state, action);
}
