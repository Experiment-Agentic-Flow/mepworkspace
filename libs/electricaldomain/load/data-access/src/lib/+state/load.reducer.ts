import { EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Action, createReducer, on } from '@ngrx/store';

import { Dictionary } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import * as LoadActions from './load.actions';
import { CalculatedValues, LoadEntity } from './load.models';

export const LOAD_FEATURE_KEY = 'load';

export interface LoadState extends LoadEntity {
  loadId?: string | undefined; // which Load record has been selected
  loaded: boolean; // has the Load list been loaded
  error?: string | null; // last known error (if any)
  projectId?: string | undefined;
  loadEntity?: LoadEntity;
  calculatedValues?: CalculatedValues;
  validationErrors: Dictionary<string, Dictionary<string, boolean>>;
  isApplying: boolean;
}

export interface LoadPartialState {
  readonly [LOAD_FEATURE_KEY]: LoadState;
}

export const loadAdapter: EntityAdapter<LoadEntity> = createEntityAdapter<LoadEntity>();

export const initialLoadState: LoadState = loadAdapter.getInitialState({
  // set initial required properties
  loaded: false,
  validationErrors: {},
  isApplying: false
});

const reducer = createReducer(
  initialLoadState,
  on(LoadActions.getLoadOptions, (state) => ({ ...state, loaded: false, error: null })),
  on(LoadActions.getLoadOptionsSuccess, (state, { projectId, loadId, load }) => ({
    ...state,
    projectId: projectId,
    loadId: loadId,
    loaded: true,
    loadEntity: load,
    validationErrors: {},
    calculatedValues:
    {
      ...state.calculatedValues,
      is30mARcdRequired: load.options?.loadType?.is30mARcdRequired,
      isAfddRequired: load.options?.loadType?.isAfddRequired,
    }
  })),
  on(LoadActions.getLoadOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(LoadActions.updateLoadOptions, (state) => {
    return ({
      ...state, loaded: false, error: null
    });
  }),
  on(LoadActions.updateLoadOptionsSuccess, (state, { load }) => ({
    ...state,
    loaded: true,
    loadEntity: load,
    validationErrors: {},
    calculatedValues:
    {
      ...state.calculatedValues,
      is30mARcdRequired: load.options?.loadType?.is30mARcdRequired,
      isAfddRequired: load.options?.loadType?.isAfddRequired,
    }
  })),
  on(LoadActions.updateLoadOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(LoadActions.applyLoadChanges, (state) => ({ ...state, loaded: false, error: null })),
  on(LoadActions.applyLoadChangesSuccess, (state, { applyResponse }) => ({
    ...state,
    loaded: true,
    applySuccess: applyResponse.success,
    applyErrors: applyResponse.errors
  })),
  on(LoadActions.applyLoadChangesFailure, (state, { error }) => ({ ...state, error: error, loaded: true })),

  /* Region Load Type*/

  on(LoadActions.setLoadTypeId, (state, { id }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loadType:
        {
          ...state.loadEntity?.currentState?.loadType!, id: id
        }
      }
    }
  })),

  on(LoadActions.setLoadTypeIsDomesticLighting, (state, { isDomesticLighting }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loadType:
        {
          ...state.loadEntity?.currentState?.loadType!, isDomesticLighting: isDomesticLighting
        }
      }
    }
  })),

  on(LoadActions.setLoadTypeLengthToFirstFitting, (state, { lengthToFirstFitting }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loadType:
        {
          ...state.loadEntity?.currentState?.loadType!, lengthToFirstFitting: lengthToFirstFitting
        }
      }
    }
  })),

  on(LoadActions.setLoadTypeInstalledInLocationWhichRequiresAfdd, (state, { installedInLocationWhichRequiresAfdd }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loadType:
        {
          ...state.loadEntity?.currentState?.loadType!, installedInLocationWhichRequiresAfdd: installedInLocationWhichRequiresAfdd
        }
      }
    }
  })),

  on(LoadActions.setLoadTypeSocketIsForSpecificEquipment, (state, { socketIsForSpecificEquipment }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loadType:
        {
          ...state.loadEntity?.currentState?.loadType!, socketIsForSpecificEquipment: socketIsForSpecificEquipment
        }
      }
    }
  })),

  on(LoadActions.setLoadTypeSocketUsedByInstructedOrSkilledPerson, (state, { socketUsedByInstructedOrSkilledPerson }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loadType:
        {
          ...state.loadEntity?.currentState?.loadType!, socketUsedByInstructedOrSkilledPerson: socketUsedByInstructedOrSkilledPerson
        }
      }
    }
  })),

  on(LoadActions.setLoadTypeSocketUsedUnderSupervision, (state, { socketUsedUnderSupervision }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loadType:
        {
          ...state.loadEntity?.currentState?.loadType!, socketUsedUnderSupervision: socketUsedUnderSupervision
        }
      }
    }
  })),

  on(LoadActions.setLoadTypeSocketNotInDwelling, (state, { socketNotInDwelling }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loadType:
        {
          ...state.loadEntity?.currentState?.loadType!, socketNotInDwelling: socketNotInDwelling
        }
      }
    }
  })),

  /* End of Region Load Type*/

  on(LoadActions.setCurrent, (state, { current }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loading:
        {
          ...state.loadEntity?.currentState?.loading!,
          current: current
        }
      }
    }
  })),

  on(LoadActions.setPowerFactor, (state, { powerFactor }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loading:
        {
          ...state.loadEntity?.currentState?.loading!,
          powerFactor: powerFactor
        }
      }
    }
  })),

  on(LoadActions.setThirdHarmonic, (state, { thirdHarmonic }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState,
        loading:
        {
          ...state.loadEntity?.currentState?.loading!,
          thirdHarmonic: thirdHarmonic
        }
      }
    }
  })),

  on(LoadActions.setLoadName, (state, { loadName }) =>
  ({
    ...state,
    loadEntity: {
      ...state.loadEntity,
      currentState: {
        ...state.loadEntity?.currentState,
        name: loadName,
      }
    }
  })),

  on(LoadActions.setConnectionType, (state, { connectionType }) => ({
    ...state,
    loadEntity:
    {
      ...state.loadEntity,
      currentState:
      {
        ...state.loadEntity?.currentState, connectionType: connectionType
      }
    }
  })),

  on(LoadActions.getIs30mARcdRequired, (state) => ({ ...state, loaded: false, error: null })),
  on(LoadActions.getIs30mARcdRequiredSuccess, (state, { is30mARcdRequired }) => ({
    ...state,
    loaded: true,
    calculatedValues:
    {
      ...state.calculatedValues, is30mARcdRequired: is30mARcdRequired
    }
  })),
  on(LoadActions.getIs30mARcdRequiredFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(LoadActions.getIsAfddRequired, (state) => ({ ...state, loaded: false, error: null })),
  on(LoadActions.getIsAfddRequiredSuccess, (state, { isAfddRequired }) => ({
    ...state,
    loaded: true,
    calculatedValues:
    {
      ...state.calculatedValues, isAfddRequired: isAfddRequired
    }
  })),
  on(LoadActions.getIsAfddRequiredFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(LoadActions.setMaxDisconnectionTimeMode, (state, { maxDisconnectionTimeMode }) => {
    //console.log("LoadActions.setMaxDisconnectionTimeMode -> inside load.reducer.ts");
    return ({
      ...state,
      loadEntity: {
        ...state.loadEntity,
        currentState: {
          ...state.loadEntity?.currentState,
          disconnection: {
            ...state.loadEntity?.currentState?.disconnection!, maxDisconnectionTimeMode: maxDisconnectionTimeMode
          }
        }
      }
    });
  }),

  on(LoadActions.setDisconnectionTime, (state, { disconnectionTime }) => {
    //console.log("LoadActions.setDisconnectionTime -> inside load.reducer.ts");
    return ({
      ...state,
      loadEntity: {
        ...state.loadEntity,
        currentState: {
          ...state.loadEntity?.currentState,
          disconnection: {
            ...state.loadEntity?.currentState?.disconnection!, disconnectionTime: disconnectionTime
          }
        }
      }
    });
  }),

  on(LoadActions.setDiversityFactor, (state, { diversityFactor }) => ({
    ...state,
    loadEntity: {
      ...state.loadEntity,
      currentState: {
        ...state.loadEntity?.currentState,
        diversity: {
          ...state.loadEntity?.currentState?.diversity!, diversityFactor: diversityFactor
        }
      }
    }
  })),

  on(LoadActions.setIsDuty, (state, { isDuty }) => ({
    ...state,
    loadEntity: {
      ...state.loadEntity,
      currentState: {
        ...state.loadEntity?.currentState,
        diversity: {
          ...state.loadEntity?.currentState?.diversity!, isDuty: isDuty
        }
      }
    }
  })),

  on(LoadActions.setMaxCableSize, (state, { maxCableSize }) => ({
    ...state,
    loadEntity: {
      ...state.loadEntity,
      currentState: {
        ...state.loadEntity?.currentState,
        cableSizing: {
          ...state.loadEntity?.currentState?.cableSizing!, maxCableSize: maxCableSize
        }
      }
    }
  })),

  on(LoadActions.setLimitPercentage, (state, { limitPercentage }) => ({
    ...state,
    loadEntity: {
      ...state.loadEntity,
      currentState: {
        ...state.loadEntity?.currentState,
        voltageDrop: {
          ...state.loadEntity?.currentState?.voltageDrop!, limitPercentage: limitPercentage
        }
      }
    }
  })),


  on(LoadActions.setUseGlobalLimit, (state, { useGlobalLimit }) => ({
    ...state,
    loadEntity: {
      ...state.loadEntity,
      currentState: {
        ...state.loadEntity?.currentState,
        voltageDrop: {
          ...state.loadEntity?.currentState?.voltageDrop!, useGlobalLimit: useGlobalLimit
        }
      }
    }
  })),

  on(LoadActions.calculateTruePowerSuccess, LoadActions.setTruePower, (state, { truePower }) => ({
    ...state,
    loadEntity: {
      ...state.loadEntity,
      options: {
        ...state.loadEntity?.options!,
        truePowerOptions: {
          ...state.loadEntity?.options?.truePowerOptions!,
          calculatedTruePower: truePower!,
        }
      }
    }
  })),

  on(LoadActions.calculateTruePowerFailure, (state, { error }) => ({ ...state, error, loaded: true })),


  on(LoadActions.calculateCurrentSuccess, LoadActions.setCurrent, (state, { current }) => ({
    ...state,
    loadEntity: {
      ...state.loadEntity,
      currentState: {
        ...state.loadEntity?.currentState,
        loading: {
          ...state.loadEntity?.currentState?.loading!,
          current: current!,
        }
      }
    }
  })),

  on(LoadActions.calculateCurrentFailure, (state, { error }) => ({ ...state, error, loaded: true })),


// =======================================================================================================================================

  // on(DetailsActions.detailsInvalid, (state: LoadState, { validationGroup, controlName }) => ({
  //   ...state,
  //   validationErrors: {
  //     ...state.validationErrors,
  //     ['Details']: {
  //       ...(state.validationErrors['Details'] ?? {}),
  //       [`${validationGroup}.${controlName}`]: true,
  //     },
  //   },
  // })),
  // on(DetailsActions.detailsValid, (state: LoadState, { validationGroup, controlName }) => ({
  //   ...state,
  //   validationErrors: {
  //     ...state.validationErrors,
  //     ['Details']: (
  //       ({[`${validationGroup}.${controlName}`]: removedKey, ...remainingDictionary }) => remainingDictionary
  //     )(state.validationErrors['Details'] ?? {}),
  //   },
  // })),

// =======================================================================================================================================

  // on(ConnectionActions.connectionInvalid, (state: LoadState, { validationGroup, controlName }) => ({
  //   ...state,
  //   validationErrors: {
  //     ...state.validationErrors,
  //     ['Connection']: {
  //       ...(state.validationErrors['Connection'] ?? {}),
  //       [`${validationGroup}.${controlName}`]: true,
  //     },
  //   },
  // })),
  // on(ConnectionActions.connectionValid, (state: LoadState, { validationGroup, controlName }) => ({
  //   ...state,
  //   validationErrors: {
  //     ...state.validationErrors,
  //     ['Connection']: (
  //       ({[`${validationGroup}.${controlName}`]: removedKey, ...remainingDictionary }) => remainingDictionary
  //     )(state.validationErrors['Connection'] ?? {}),
  //   },
  // })),

// =======================================================================================================================================

  // on(VoltageDropActions.voltageDropInvalid, (state: LoadState, { validationGroup, controlName }) => ({
  // ...state,
  // validationErrors: {
  //   ...state.validationErrors,
  //   ['VoltageDrop']: {
  //     ...(state.validationErrors['VoltageDrop'] ?? {}),
  //     [`${validationGroup}.${controlName}`]: true,
  //   },
  // },
  // })),
  // on(VoltageDropActions.voltageDropValid, (state: LoadState, { validationGroup, controlName }) => ({
  // ...state,
  // validationErrors: {
  //   ...state.validationErrors,
  //   ['VoltageDrop']: (
  //     ({[`${validationGroup}.${controlName}`]: removedKey, ...remainingDictionary }) => remainingDictionary
  //   )(state.validationErrors['VoltageDrop'] ?? {}),
  // },
  // })),

// =======================================================================================================================================

on(LoadActions.validityChecked, (state: LoadState, { isValid, validationSection, validationGroup, validationName }) => {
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

// =======================================================================================================================================
);

export function loadReducer(state: LoadState | undefined, action: Action) {
  return reducer(state, action);
}
