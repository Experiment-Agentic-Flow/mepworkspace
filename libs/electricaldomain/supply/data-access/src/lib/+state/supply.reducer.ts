import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as SupplyActions from './supply.actions';
import { SupplyEntity } from './supply.models';

export const SUPPLY_FEATURE_KEY = 'supply';

export interface SupplyState extends EntityState<SupplyEntity> {
  selectedId?: string | number; // which Supply record has been selected;
  projectId?: string|number; //ProjectId
  loaded: boolean; // has the Supply list been loaded
  error?: string | null; // last known error (if any)
  supplyEntity?: SupplyEntity
}

export interface SupplyPartialState {
  readonly [SUPPLY_FEATURE_KEY]: SupplyState;
}

export const supplyAdapter: EntityAdapter<SupplyEntity> = createEntityAdapter<SupplyEntity>({
  selectId: (supplyEntity: SupplyEntity) => supplyEntity.supplyId || 'def_value'
});

export const initialSupplyState: SupplyState = supplyAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const reducer = createReducer(
  initialSupplyState,
  on(SupplyActions.initPage, (state) => ({ ...state, loaded: false, error: null })),
  on(SupplyActions.initializeSupply,(state) => ({...state, loaded: false, error: null })),
  on(SupplyActions.initializeSupplySuccess,(state, {supply}) =>({...state, 
                                                                    loaded: true, 
                                                                    selectedId: supply.supplyId, 
                                                                    projectId: supply.projectId, 
                                                                    supplyEntity: supply})),
  on(SupplyActions.initializeSupplyFailure, (state, { error }) => ({ ...state, error, loaded: true })),
  on(SupplyActions.updateSupplyOptions, (state) => ({...state, loaded: false, error: null}) ),
  on(SupplyActions.updateSupplyOptionsSuccess,(state, {supply}) =>({...state, 
    loaded: true, 
    selectedId: supply.supplyId, 
    projectId: supply.projectId, 
    supplyEntity: supply})),
on(SupplyActions.updateSupplyOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true })),

on(SupplyActions.updateSupply, (state) => ({...state, loaded: false, error: null}) ),
on(SupplyActions.updateSupplySuccess,(state, {applyResponse}) =>({...state, 
  loaded: true, 
  applySuccess: applyResponse.success,
  applyErrors: applyResponse.errors})),
on(SupplyActions.updateSupplyFailure, (state, { error }) => ({ ...state, error, loaded: true })),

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
on(SupplyActions.update1PhaseVoltageFailure, (state, { error }) => ({ ...state, error, loaded: true })),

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
on(SupplyActions.update3PhaseVoltageFailure, (state, { error }) => ({ ...state, error, loaded: true })),

);

export function supplyReducer(state: SupplyState | undefined, action: Action) {
  return reducer(state, action);
}
