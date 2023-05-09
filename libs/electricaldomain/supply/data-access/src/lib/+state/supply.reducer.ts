import { createReducer, on, Action } from '@ngrx/store';

import * as SupplyActions from './supply.actions';
import { SupplyEntity } from './supply.models';

export const SUPPLY_FEATURE_KEY = 'supply';

export interface SupplyState extends SupplyEntity {
  supplyId?: string | undefined; // which Supply record has been selected;
  projectId?: string| undefined; //ProjectId
  loaded: boolean; // has the Supply list been loaded
  error?: string | null; // last known error (if any)
  supplyEntity?: SupplyEntity
}

export interface SupplyPartialState {
  readonly [SUPPLY_FEATURE_KEY]: SupplyState;
}

export const initialSupplyState: SupplyState = {
  // set initial required properties
  loaded: false,
};

const reducer = createReducer(
  initialSupplyState,
  on(SupplyActions.initPage, (state) => ({ ...state, loaded: false, error: null })),
  on(SupplyActions.initializeSupply,(state) => ({...state, loaded: false, error: null })),
  on(SupplyActions.initializeSupplySuccess,(state, {supply}) =>({...state, 
                                                                    loaded: true, 
                                                                    supplyId: supply.supplyId, 
                                                                    projectId: supply.projectId, 
                                                                    supplyEntity: supply})),
  on(SupplyActions.initializeSupplyFailure, (state, { error }) => ({ ...state, error: error, loaded: true })),
  on(SupplyActions.updateSupplyOptions, (state) => ({...state, loaded: false, error: null}) ),
  on(SupplyActions.updateSupplyOptionsSuccess,(state, {supply}) =>({...state, 
    loaded: true, 
    supplyId: supply.supplyId, 
    projectId: supply.projectId, 
    supplyEntity: supply})),
on(SupplyActions.updateSupplyOptionsFailure, (state, { error }) => ({ ...state, error : error, loaded: true })),

on(SupplyActions.updateSupply, (state) => ({...state, loaded: false, error: null}) ),
on(SupplyActions.updateSupplySuccess,(state, {applyResponse}) =>({...state, 
  loaded: true, 
  applySuccess: applyResponse.success,
  applyErrors: applyResponse.errors})),
on(SupplyActions.updateSupplyFailure, (state, { error }) => ({ ...state, error: error, loaded: true })),

on(SupplyActions.update1PhaseVoltage, (state) => ({...state, loaded: false, error: null}) ),
on(SupplyActions.update1PhaseVoltageSuccess,(state, {viewSupply}) =>({...state, 
  loaded: true, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState : 
      {...state.supplyEntity?.currentState, nominalSinglePhaseVoltage: viewSupply.nominalSinglePhaseVoltage
      }
    }
  })),
on(SupplyActions.update1PhaseVoltageFailure, (state, { error }) => ({ ...state, error, loaded: true })),

on(SupplyActions.update3PhaseVoltage, (state) => ({...state, loaded: false, error: null}) ),
on(SupplyActions.update3PhaseVoltageSuccess,(state, {viewSupply}) =>({...state, 
  loaded: true, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState : 
        {...state.supplyEntity?.currentState, nominalThreePhaseVoltage: viewSupply.nominalThreePhaseVoltage
        }
    }
  })),
on(SupplyActions.update3PhaseVoltageFailure, (state, { error }) => ({ ...state, error, loaded: true })),

on(SupplyActions.setPhase,(state, {viewSupply}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, phase: viewSupply.phase
      }
    }
  })),

on(SupplyActions.setFrequency,(state, {frequency}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, frequency: frequency
      }
    }
  })),

on(SupplyActions.set3PhaseVoltage,(state, {viewSupply}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, nominalThreePhaseVoltage: viewSupply.nominalThreePhaseVoltage
      }
    }
  })),
  
on(SupplyActions.set1PhaseVoltage,(state, {viewSupply}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, nominalSinglePhaseVoltage: viewSupply.nominalSinglePhaseVoltage
      }
    }
  })),  

on(SupplyActions.setSystemEarthing,(state, {viewSupply}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, systemEarthing: viewSupply.systemEarthing
      }
    }
  })),

on(SupplyActions.setProtectiveEquipotentialBonding,(state, {viewSupply}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState,
        ttEarthingSettings:
        {...state.supplyEntity?.currentState?.ttEarthingSettings!, protectiveEquipotentialBonding: viewSupply.ttEarthingSettings?.protectiveEquipotentialBonding!
        }
      }
    }
  })),
);

export function supplyReducer(state: SupplyState | undefined, action: Action) {
  return reducer(state, action);
}