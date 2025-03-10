import { createReducer, on, Action } from '@ngrx/store';

import * as SupplyActions from './supply.actions';
import { SupplyEntity } from './supply.models';
import { Dictionary } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import * as SupplyConstants from './supply.constants';

export const SUPPLY_FEATURE_KEY = 'supply';

export interface SupplyState extends SupplyEntity {
  projectId?: string | undefined; //ProjectId
  supplyId?: string | undefined; // which Supply record has been selected;
  loaded: boolean; // has the Supply list been loaded
  error?: string | null; // last known error (if any)
  supplyEntity?: SupplyEntity;
  validationErrors: Dictionary<string, Dictionary<string, boolean>>;
}

export interface SupplyPartialState {
  readonly [SUPPLY_FEATURE_KEY]: SupplyState;
}

export const initialSupplyState: SupplyState = {
  // set initial required properties
  loaded: false,
  validationErrors: {},
};

const reducer = createReducer(
  initialSupplyState,
  on(SupplyActions.initPage, (state) => ({ ...state, loaded: false, error: null })),

  on(SupplyActions.initializeSupply, (state) => ({ 
    ...state, 
    loaded: false, 
    error: null 
  })),
  on(SupplyActions.initializeSupplySuccess, (state, { projectId, supplyId, supply }) => ({
    ...state,
    loaded: true,
    projectId: projectId,
    supplyId: supplyId,
    supplyEntity: supply,
    validationErrors: {}
  })),
  on(SupplyActions.initializeSupplyFailure, (state, { error }) => ({ 
    ...state, 
    error: error, 
    loaded: true 
  })),

  on(SupplyActions.updateSupplyOptions, (state) => ({ 
    ...state, 
    loaded: false, 
    error: null 
  })),
  on(SupplyActions.updateSupplyOptionsSuccess, (state, { supply }) => ({
    ...state,
    loaded: true,
    supplyEntity: supply,
    validationErrors: {}
  })),
  on(SupplyActions.updateSupplyOptionsFailure, (state, { error }) => ({ 
    ...state, 
    error: error, 
    loaded: true 
  })),

  on(SupplyActions.updateSupply, (state) => ({ ...state, loaded: false, error: null })),
  on(SupplyActions.updateSupplySuccess, (state, { applyResponse }) => ({
    ...state,
    loaded: true,
    applySuccess: applyResponse.success,
    applyErrors: applyResponse.errors
  })),
  on(SupplyActions.updateSupplyFailure, (state, { error }) => ({ ...state, error: error, loaded: true })),

  on(SupplyActions.update1PhaseVoltage, (state) => ({ ...state, loaded: false, error: null })),
  on(SupplyActions.update1PhaseVoltageSuccess, (state, { voltage }) => ({
    ...state,
    loaded: true,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, 
        nominalSinglePhaseVoltage: voltage
      }
    },
  })),
  on(SupplyActions.update1PhaseVoltageFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(SupplyActions.update3PhaseVoltage, (state) => ({ ...state, loaded: false, error: null })),
  on(SupplyActions.update3PhaseVoltageSuccess, (state, { voltage }) => ({
    ...state,
    loaded: true,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, 
        nominalThreePhaseVoltage: voltage
      }
    },
  })),
  on(SupplyActions.update3PhaseVoltageFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(SupplyActions.getFaultLevels, (state) => ({ 
    ...state, 
    loaded: false, 
    error: null 
  })),
  // #region ============================================================================================================================
  on(SupplyActions.getFaultLevelsSuccess, (state, { typeOfFaultLevel, faultLevels }) => {

    if (typeOfFaultLevel === SupplyConstants.Phase) {

      const commonKeyRoot: string =
        `${SupplyConstants.FaultLevels}.${SupplyConstants.phaseFaultLevel}`;

      const updatedValidationErrors = Object.keys(state.validationErrors[SupplyConstants.FaultConditionsValidationErrorsKey] ?? {})
        .filter(key => !key.startsWith(commonKeyRoot))
        .reduce((valErrs, key) => {
          valErrs[key] = state.validationErrors[SupplyConstants.FaultConditionsValidationErrorsKey][key];
          return valErrs;
        }, {} as Dictionary<string, boolean>);

      return ({
        ...state,
        loaded: true,
        validationErrors: {
          ...state.validationErrors,
          [SupplyConstants.FaultConditionsValidationErrorsKey]: updatedValidationErrors,
        },
        supplyEntity: {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            phaseFaultLevels:
            {
              ...state.supplyEntity?.currentState?.phaseFaultLevels!,
              faultCurrent: faultLevels.faultCurrent,
              powerFactor: faultLevels.powerFactor,
              ze: faultLevels.ze,
              re: faultLevels.re,
              xe: faultLevels.xe
            }
          }
        },
      });
    }
    else if (typeOfFaultLevel === SupplyConstants.Earth) {

      const commonKeyRoot: string =
        `${SupplyConstants.FaultLevels}.${SupplyConstants.earthFaultLevel}`;

      const updatedValidationErrors = Object.keys(state.validationErrors[SupplyConstants.FaultConditionsValidationErrorsKey] ?? {})
        .filter(key => !key.startsWith(commonKeyRoot))
        .reduce((valErrs, key) => {
          valErrs[key] = state.validationErrors[SupplyConstants.FaultConditionsValidationErrorsKey][key];
          return valErrs;
        }, {} as Dictionary<string, boolean>);
      
      return ({
        ...state,
        loaded: true,
        validationErrors: {
          ...state.validationErrors,
          [SupplyConstants.FaultConditionsValidationErrorsKey]: updatedValidationErrors,
        },
        supplyEntity: {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            earthFaultLevels:
            {
              ...state.supplyEntity?.currentState?.earthFaultLevels!,
              faultCurrent: faultLevels.faultCurrent,
              powerFactor: faultLevels.powerFactor,
              ze: faultLevels.ze,
              re: faultLevels.re,
              xe: faultLevels.xe
            }
          }
        },
      });
    }
    return state;
  }),
  on(SupplyActions.getFaultLevelsFailure, (state, { error }) => ({ 
    ...state, 
    error, 
    loaded: true 
  })),

  on(SupplyActions.setConnectionType, (state, { connectionType }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, connectionType: connectionType
      }
    }
  })),

  on(SupplyActions.setSpecificPhase, (state, { specificPhase }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, specificPhase: specificPhase
      }
    }
  })),

  on(SupplyActions.setFrequency, (state, { frequency }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, frequency: frequency
      }
    }
  })),

  on(SupplyActions.set3PhaseVoltage, (state, { voltage }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, nominalThreePhaseVoltage: voltage
      }
    }
  })),

  on(SupplyActions.set1PhaseVoltage, (state, { voltage }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, nominalSinglePhaseVoltage: voltage
      }
    }
  })),

  on(SupplyActions.setPhaseConductorSizingMode, (state, { phaseConductorSizingMode }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, phaseConductorSizingMode: phaseConductorSizingMode
      }
    }
  })),

  on(SupplyActions.setNumberInParallel, (state, { numberInParallel }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, numberInParallel: numberInParallel
      }
    }
  })),

  on(SupplyActions.setSystemEarthing, (state, { systemEarthing }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, systemEarthing: systemEarthing
      }
    }
  })),

  on(SupplyActions.setProtectiveEquipotentialBonding, (state, { protectiveEquipotentialBonding }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState,
        ttEarthingSettings:
        {
          ...state.supplyEntity?.currentState?.ttEarthingSettings!, protectiveEquipotentialBonding: protectiveEquipotentialBonding
        }
      }
    }
  })),

  on(SupplyActions.setVoltageDropSettings, (state, { voltageDropSettings }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, voltageDropSettings: voltageDropSettings
      }
    }
  })),

  on(SupplyActions.setFaultLevelFaultCurrent, (state, { typeOfFaultLevel, faultLevelFaultCurrent }) => {
    if (typeOfFaultLevel === SupplyConstants.Phase) {
      return ({
        ...state,
        supplyEntity:
        {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            phaseFaultLevels:
            {
              ...state.supplyEntity?.currentState?.phaseFaultLevels!, faultCurrent: faultLevelFaultCurrent
            }
          }
        }
      });
    }
    else if (typeOfFaultLevel === SupplyConstants.Earth) {
      return ({
        ...state,
        supplyEntity:
        {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            earthFaultLevels:
            {
              ...state.supplyEntity?.currentState?.earthFaultLevels!, faultCurrent: faultLevelFaultCurrent
            }
          }
        }
      });
    }
    return state;
  }),

  on(SupplyActions.setFaultLevelPowerFactor, (state, { typeOfFaultLevel, faultLevelPowerFactor }) => {
    if (typeOfFaultLevel === SupplyConstants.Phase) {
      return ({
        ...state,
        supplyEntity:
        {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            phaseFaultLevels:
            {
              ...state.supplyEntity?.currentState?.phaseFaultLevels!, powerFactor: faultLevelPowerFactor
            }
          }
        }
      });
    }
    else if (typeOfFaultLevel === SupplyConstants.Earth) {
      return ({
        ...state,
        supplyEntity:
        {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            earthFaultLevels:
            {
              ...state.supplyEntity?.currentState?.earthFaultLevels!, powerFactor: faultLevelPowerFactor
            }
          }
        }
      });
    }
    return state;
  }),

  on(SupplyActions.setFaultLevelZe, (state, { typeOfFaultLevel, faultLevelZe }) => {
    if (typeOfFaultLevel === SupplyConstants.Phase) {
      return ({
        ...state,
        supplyEntity:
        {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            phaseFaultLevels:
            {
              ...state.supplyEntity?.currentState?.phaseFaultLevels!, ze: faultLevelZe
            }
          }
        }
      });
    }
    else if (typeOfFaultLevel === SupplyConstants.Earth) {
      return ({
        ...state,
        supplyEntity:
        {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            earthFaultLevels:
            {
              ...state.supplyEntity?.currentState?.earthFaultLevels!, ze: faultLevelZe
            }
          }
        }
      });
    }
    return state;
  }),

  on(SupplyActions.setFaultLevelRe, (state, { typeOfFaultLevel, faultLevelRe }) => {
    if (typeOfFaultLevel === SupplyConstants.Phase) {
      return ({
        ...state,
        supplyEntity:
        {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            phaseFaultLevels:
            {
              ...state.supplyEntity?.currentState?.phaseFaultLevels!, re: faultLevelRe
            }
          }
        }
      });
    }
    else if (typeOfFaultLevel === SupplyConstants.Earth) {
      return ({
        ...state,
        supplyEntity:
        {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            earthFaultLevels:
            {
              ...state.supplyEntity?.currentState?.earthFaultLevels!, re: faultLevelRe
            }
          }
        }
      });
    }
    return state;
  }),

  on(SupplyActions.setFaultLevelXe, (state, { typeOfFaultLevel, faultLevelXe }) => {
    if (typeOfFaultLevel === SupplyConstants.Phase) {
      return ({
        ...state,
        supplyEntity:
        {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            phaseFaultLevels:
            {
              ...state.supplyEntity?.currentState?.phaseFaultLevels!, xe: faultLevelXe
            }
          }
        }
      });
    }
    else if (typeOfFaultLevel === SupplyConstants.Earth) {
      return ({
        ...state,
        supplyEntity:
        {
          ...state.supplyEntity,
          currentState:
          {
            ...state.supplyEntity?.currentState,
            earthFaultLevels:
            {
              ...state.supplyEntity?.currentState?.earthFaultLevels!, xe: faultLevelXe
            }
          }
        }
      });
    }
    return state;
  }),

  on(SupplyActions.setTnEarthingSettings, (state, { tnEarthingSettings }) => ({
    ...state,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState, tnEarthingSettings: tnEarthingSettings
      }
    }
  })),

  on(SupplyActions.fetchTnEarthingSettingsOptions, (state) => (
    {
      ...state,
      loaded: false,
      error: null
    })),
  on(SupplyActions.fetchTnEarthingSettingsOptionsSuccess, (state, { tnEarthingSettingsOptions }) => ({
    ...state,
    loaded: true,
    supplyEntity:
    {
      ...state.supplyEntity,
      options:
      {
        ...state.supplyEntity?.options!,
        tnEarthingSettings: tnEarthingSettingsOptions
      }
    }
  })),
  on(SupplyActions.fetchTnEarthingSettingsOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(SupplyActions.calcFaultLevelByTnSupply, (state) => ({ ...state, loaded: false, error: null })),
  on(SupplyActions.calcFaultLevelByTnSupplySuccess, (state, { faultLevelResponse }) => ({
    ...state,
    loaded: true,
    supplyEntity:
    {
      ...state.supplyEntity,
      currentState:
      {
        ...state.supplyEntity?.currentState,
        earthFaultLevels: faultLevelResponse.earthFaultLevels!,
        phaseFaultLevels: faultLevelResponse.phaseFaultLevels!
      }
    }
  })),
  on(SupplyActions.calcFaultLevelByTnSupplyFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(SupplyActions.setSupplyName, (state, { supplyName }) =>
  ({
    ...state,
    supplyEntity: {
      ...state.supplyEntity,
      currentState: {
        ...state.supplyEntity?.currentState,
        name: supplyName,
      }
    }
  })),

  on(SupplyActions.setSupplyDesc, (state, { supplyDesc }) => ({
    ...state,
    supplyEntity: {
      ...state.supplyEntity,
      currentState: {
        ...state.supplyEntity?.currentState,
        description: supplyDesc
      }
    }
  })),

  on(SupplyActions.validityChecked, (state: SupplyState, { isValid, validationSection, validationGroup, validationName }) => {
    if (isValid) {
      return ({
        ...state,
        validationErrors: {
          ...state.validationErrors,
          [validationSection]: (
            ({[`${validationGroup}.${validationName}`]: removedKey, ...remainingDictionary }) => remainingDictionary
          )(state.validationErrors[validationSection] ?? {}),
        },
      })
    }
    else {
      return ({
        ...state,
        validationErrors: {
          ...state.validationErrors,
          [validationSection]: {
            ...(state.validationErrors[validationSection] ?? {}),
            [`${validationGroup}.${validationName}`]: true,
          },
        },
      })
    }
  }),

  on(SupplyActions.groupValidityAsserted, (state: SupplyState, { validationSection, validationGroup }) => {
    
    const updatedValidationErrors = Object.keys(state.validationErrors[validationSection] ?? {})
      .filter(key => !key.startsWith(`${validationGroup}.`))
      .reduce((valErrs, key) => {
        valErrs[key] = state.validationErrors[validationSection][key];
        return valErrs;
      }, {} as Dictionary<string, boolean>);
  
    return ({
      ...state,
      validationErrors: {
        ...state.validationErrors,
        [validationSection]: updatedValidationErrors,
      },
    });
  }),

  on(SupplyActions.subGroupValidityAsserted, (state: SupplyState, { validationSection, validationGroup, validationNameStartsWith }) => {
    
    const updatedValidationErrors = Object.keys(state.validationErrors[validationSection] ?? {})
      .filter(key => !key.startsWith(`${validationGroup}.${validationNameStartsWith}`))
      .reduce((valErrs, key) => {
        valErrs[key] = state.validationErrors[validationSection][key];
        return valErrs;
      }, {} as Dictionary<string, boolean>);
  
    return ({
      ...state,
      validationErrors: {
        ...state.validationErrors,
        [validationSection]: updatedValidationErrors,
      },
    });
  }),
);

export function supplyReducer(state: SupplyState | undefined, action: Action) {
  return reducer(state, action);
}