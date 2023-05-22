import { createReducer, on, Action } from '@ngrx/store';

import * as SupplyActions from './supply.actions';
import { SupplyEntity } from './supply.models';

export const SUPPLY_FEATURE_KEY = 'supply';

export interface SupplyState extends SupplyEntity {
  projectId?: string| undefined; //ProjectId
  supplyId?: string | undefined; // which Supply record has been selected;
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
  on(SupplyActions.initPage, (state) => ({...state, loaded: false, error: null})),
  on(SupplyActions.initializeSupply,(state) => ({...state, loaded: false, error: null})),
  on(SupplyActions.initializeSupplySuccess,(state, {projectId, supplyId, supply}) =>({...state, 
                                                                    loaded: true, 
                                                                    projectId: projectId, 
                                                                    supplyId: supplyId,                                                                 
                                                                    supplyEntity: supply})),
  on(SupplyActions.initializeSupplyFailure, (state, {error}) => ({...state, error: error, loaded: true})),
  on(SupplyActions.updateSupplyOptions, (state) => ({...state, loaded: false, error: null}) ),
  on(SupplyActions.updateSupplyOptionsSuccess,(state, {supply}) =>({...state, 
    loaded: true,
    supplyEntity: supply})),
on(SupplyActions.updateSupplyOptionsFailure, (state, {error}) => ({...state, error : error, loaded: true})),

on(SupplyActions.updateSupply, (state) => ({...state, loaded: false, error: null}) ),
on(SupplyActions.updateSupplySuccess,(state, {applyResponse}) =>({...state, 
  loaded: true, 
  applySuccess: applyResponse.success,
  applyErrors: applyResponse.errors})),
on(SupplyActions.updateSupplyFailure, (state, {error}) => ({...state, error: error, loaded: true})),

on(SupplyActions.update1PhaseVoltage, (state) => ({...state, loaded: false, error: null}) ),
on(SupplyActions.update1PhaseVoltageSuccess,(state, {voltage}) =>({...state, 
  loaded: true, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState : 
      {...state.supplyEntity?.currentState, nominalSinglePhaseVoltage: voltage
      }
    }
  })),
on(SupplyActions.update1PhaseVoltageFailure, (state, {error}) => ({...state, error, loaded: true})),

on(SupplyActions.update3PhaseVoltage, (state) => ({...state, loaded: false, error: null}) ),
on(SupplyActions.update3PhaseVoltageSuccess,(state, {voltage}) =>({...state, 
  loaded: true, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState : 
        {...state.supplyEntity?.currentState, nominalThreePhaseVoltage: voltage
        }
    }
  })),
on(SupplyActions.update3PhaseVoltageFailure, (state, {error}) => ({...state, error, loaded: true})),

on(SupplyActions.setPhase,(state, {phase}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, phase: phase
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

on(SupplyActions.set3PhaseVoltage,(state, {voltage}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, nominalThreePhaseVoltage: voltage
      }
    }
  })),
  
on(SupplyActions.set1PhaseVoltage,(state, {voltage}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, nominalSinglePhaseVoltage: voltage
      }
    }
  })),  

on(SupplyActions.setPhaseConductorSizingMode,(state, {phaseConductorSizingMode}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, phaseConductorSizingMode: phaseConductorSizingMode
      }
    }
  })),

on(SupplyActions.setNumberInParallel,(state, {numberInParallel}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, numberInParallel: numberInParallel
      }
    }
  })),

on(SupplyActions.setSystemEarthing,(state, {systemEarthing}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState, systemEarthing: systemEarthing
      }
    }
  })),

on(SupplyActions.setProtectiveEquipotentialBonding,(state, {protectiveEquipotentialBonding}) =>({...state, 
  supplyEntity: 
    {...state.supplyEntity, 
      currentState: 
      {...state.supplyEntity?.currentState,
        ttEarthingSettings:
        {...state.supplyEntity?.currentState?.ttEarthingSettings!, protectiveEquipotentialBonding: protectiveEquipotentialBonding
        }
      }
    }
  })),

  on(SupplyActions.setVoltageDropSettings,(state, {voltageDropSettings}) =>({...state, 
    supplyEntity: 
      {...state.supplyEntity, 
        currentState: 
        {...state.supplyEntity?.currentState, voltageDropSettings: voltageDropSettings
        }
      }
    })),

    on(SupplyActions.fetchVoltageDropSettingsOptions,(state, {voltageDropSettings}) =>({...state, 
      supplyEntity: 
        {...state.supplyEntity, 
          currentState: 
          {...state.supplyEntity?.currentState, voltageDropSettings: voltageDropSettings
          }
        }
      }))
);

export function supplyReducer(state: SupplyState | undefined, action: Action) {
  return reducer(state, action);
}