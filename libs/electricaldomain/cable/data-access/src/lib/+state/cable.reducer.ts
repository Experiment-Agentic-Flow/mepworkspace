import { createReducer, on, Action } from '@ngrx/store';

import * as CableActions from './cable.actions';
import { CableEntity, CalculatedValues } from './cable.models';
import { ButtonStatus, Dictionary } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ConnectionActions, DetailsActions, GroupingActions, LegacyActions } from './cable.actions';

export const CABLE_FEATURE_KEY = 'cable';

export interface CableState extends CableEntity { //, ButtonStatus {
  projectId?: string| undefined;
  cableId?: string;
  loaded: boolean; // has the Cable list been loaded
  error?: string | null; // last known error (if any)
  cableEntity?: CableEntity;
  calculatedValues?: CalculatedValues;
  validationErrors: Dictionary<string, Dictionary<string, boolean>>;
  isApplying: boolean;
  isCpcChecked: boolean;
}

export interface CablePartialState {
  readonly [CABLE_FEATURE_KEY]: CableState;
}

export const initialCableState: CableState = {
  // set initial required properties
  loaded: false,
  validationErrors: {},
  isApplying: false,
  isCpcChecked: true
};

const reducer = createReducer(
  initialCableState,

  on(CableActions.getCableOptions,
    (state) => ({
      ...state,
      loaded: false,
      error: null,
     })
  ),
  on(CableActions.getCableOptionsSuccess, (state, { projectId, cableId, cable }) => ({
    ...state,
    projectId: projectId,
    cableId: cableId,
    loaded: true,
    validationErrors: {},
    cableEntity: cable,
    calculatedValues: {
      ...state.calculatedValues,
      calculatedCd: cable.options?.inGroundProperties?.calculatedCd,
      calculatedCs: cable.options?.inGroundProperties?.calculatedCs,
      calculatedCi: cable.options?.thermalInsulation?.calculatedCi,
      calculatedCa: cable.options?.cableThermalSettings?.calculatedCa,
    },
  })),
  on(CableActions.getCableOptionsFailure, (state, { error }) => ({
    ...state,
    error,
    loaded: true,
  })),

  on(CableActions.updateCableOptions, (state) => ({
    ...state, 
    loaded: false, 
    error: null, 
  })),
  on(CableActions.updateCableOptionsSuccess, (state, { cable }) => ({
    ...state,
    loaded: true,
    cableEntity: cable,
    validationErrors: {},
    calculatedValues: {
      ...state.calculatedValues,
      calculatedCd: cable.options?.inGroundProperties?.calculatedCd,
      calculatedCs: cable.options?.inGroundProperties?.calculatedCs,
      calculatedCi: cable.options?.thermalInsulation?.calculatedCi,
      calculatedCa: cable.options?.cableThermalSettings?.calculatedCa,
    },
  })),
  on(CableActions.updateCableOptionsFailure, (state, { error }) => ({
    ...state,
    error,
    loaded: true,
  })),

  on(CableActions.applyCableChanges, (state) => ({
    ...state,
    loaded: false,
    error: null,
    isApplying: true,
  })),
  // todo: no cable loaded?
  on(CableActions.applyCableChangesSuccess, (state, { applyResponse }) => ({
    ...state,
    loaded: true,
    // isApplyEnabled: true,
    isApplying: false,
    applySuccess: applyResponse.success,
    applyErrors: applyResponse.errors,
  })),
  on(CableActions.applyCableChangesFailure, (state, { error }) => ({
    ...state,
    error: error,
    loaded: true,
    isApplying: false,
  })),

  // For the getCableEuroClassificationOptions action, we don't initially set the "loaded" member to false
  // and then set it to true when the action is successful, because this action is called inside the "cable-euro-class" component
  // and we don't want this component to call its constructor every time it calls the getCableEuroClassificationOptions action.
  on(CableActions.getCableEuroClassificationOptions, (state) => ({ ...state, error: null })),
  on(CableActions.getCableEuroClassificationOptionsSuccess, (state, { cableEuroClassificationOptions }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      options: { ...state.cableEntity?.options, euroClassification: cableEuroClassificationOptions },
    },
  })),
  on(CableActions.getCableEuroClassificationOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(CableActions.getCalculatedCd, (state) => ({ ...state, loaded: false, error: null })),
  on(CableActions.getCalculatedCdSuccess, (state, { calculatedCd }) => ({
    ...state,
    loaded: true,
    calculatedValues: { ...state.calculatedValues, calculatedCd: calculatedCd },
  })),
  on(CableActions.getCalculatedCdFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(CableActions.getCalculatedCs, (state) => ({ ...state, loaded: false, error: null })),
  on(CableActions.getCalculatedCsSuccess, (state, { calculatedCs }) => ({
    ...state,
    loaded: true,
    calculatedValues: { ...state.calculatedValues, calculatedCs: calculatedCs },
  })),
  on(CableActions.getCalculatedCsFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(CableActions.getCalculatedCi, (state) => ({ ...state, loaded: false, error: null })),
  on(CableActions.getCalculatedCiSuccess, (state, { calculatedCi }) => ({
    ...state,
    loaded: true,
    calculatedValues: { ...state.calculatedValues, calculatedCi: calculatedCi },
  })),
  on(CableActions.getCalculatedCiFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(CableActions.getCalculatedCa, (state) => ({ ...state, loaded: false, error: null })),
  on(CableActions.getCalculatedCaSuccess, (state, { calculatedCa }) => ({
    ...state,
    loaded: true,
    calculatedValues: { ...state.calculatedValues, calculatedCa: calculatedCa },
  })),
  on(CableActions.getCalculatedCaFailure, (state, { error }) => ({ ...state, error, loaded: true })),

  on(CableActions.setTemperature, (state, { temperature }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cableThermalSettings: { ...state.cableEntity?.currentState?.cableThermalSettings!, temperature: temperature },
      },
    },
  })),

  on(CableActions.setOverrideCa, (state, { overrideCa }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cableThermalSettings: { ...state.cableEntity?.currentState?.cableThermalSettings!, overrideCa: overrideCa },
      },
    },
  })),

  on(CableActions.setShouldOverrideCa, (state, { shouldOverrideCa }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cableThermalSettings: {
          ...state.cableEntity?.currentState?.cableThermalSettings!,
          shouldOverrideCa: shouldOverrideCa,
        },
      },
    },
  })),

  on(CableActions.setOverrideCg, (state, { overrideCg }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        groupedCablesSettings: { ...state.cableEntity?.currentState?.groupedCablesSettings!, overrideCg: overrideCg },
      },
    },
  })),

  on(CableActions.setShouldOverrideCg, (state, { shouldOverrideCg }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        groupedCablesSettings: {
          ...state.cableEntity?.currentState?.groupedCablesSettings!,
          shouldOverrideCg: shouldOverrideCg,
        },
      },
    },
  })),

  on(CableActions.setCableType, (state, { cableType }) => ({
    ...state,
    cableEntity: { ...state.cableEntity, currentState: { ...state.cableEntity?.currentState, cableType: cableType } },
  })),

  on(CableActions.setCableTypeId, (state, { cableTypeId }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cableType: {
          id: cableTypeId,
        },
      },
    },
  })),

  on(CableActions.setCableEuroClassification, (state, { cableEuroClassification }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: { ...state.cableEntity?.currentState, euroClassification: cableEuroClassification },
    },
  })),

  on(CableActions.setInstallationMethod, (state, { installationMethod }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: { ...state.cableEntity?.currentState, installationMethod: installationMethod },
    },
  })),

  on(CableActions.setCableLength, (state, { cableLength }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: { ...state.cableEntity?.currentState, cableLength: cableLength },
    },
  })),

  on(CableActions.setDepthOfLay, (state, { depthOfLay }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        inGroundProperties: { ...state.cableEntity?.currentState?.inGroundProperties!, depthOfLay: depthOfLay },
      },
    },
  })),

  on(CableActions.setOverrideCd, (state, { overrideCd }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        inGroundProperties: { ...state.cableEntity?.currentState?.inGroundProperties!, overrideCd: overrideCd },
      },
    },
  })),

  on(CableActions.setShouldOverrideCd, (state, { shouldOverrideCd }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        inGroundProperties: {
          ...state.cableEntity?.currentState?.inGroundProperties!,
          shouldOverrideCd: shouldOverrideCd,
        },
      },
    },
  })),

  on(CableActions.setSoilThermalResistivity, (state, { soilThermalResistivity }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        inGroundProperties: {
          ...state.cableEntity?.currentState?.inGroundProperties!,
          soilThermalResistivity: soilThermalResistivity,
        },
      },
    },
  })),

  on(CableActions.setOverrideCs, (state, { overrideCs }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        inGroundProperties: { ...state.cableEntity?.currentState?.inGroundProperties!, overrideCs: overrideCs },
      },
    },
  })),

  on(CableActions.setShouldOverrideCs, (state, { shouldOverrideCs }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        inGroundProperties: {
          ...state.cableEntity?.currentState?.inGroundProperties!,
          shouldOverrideCs: shouldOverrideCs,
        },
      },
    },
  })),

  on(CableActions.setConfiguration, (state, { configuration }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: { ...state.cableEntity?.currentState, configuration: configuration },
    },
  })),

  on(CableActions.setConnectionType, (state, { connectionType }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        connectionType: connectionType,
      },
    },
  })),

  on(CableActions.setConnectionType, (state, { connectionType }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        connectionType: connectionType,
      },
    },
  })),

  on(CableActions.setDistance, (state, { distance }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        thermalInsulation: { ...state.cableEntity?.currentState?.thermalInsulation!, distance: distance },
      },
    },
  })),

  on(CableActions.setOverrideCi, (state, { overrideCi }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        thermalInsulation: { ...state.cableEntity?.currentState?.thermalInsulation!, overrideCi: overrideCi },
      },
    },
  })),

  on(CableActions.setShouldOverrideCi, (state, { shouldOverrideCi }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        thermalInsulation: {
          ...state.cableEntity?.currentState?.thermalInsulation!,
          shouldOverrideCi: shouldOverrideCi,
        },
      },
    },
  })),

  on(CableActions.setSizeId, (state, { sizeId }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        size: { ...state.cableEntity?.currentState?.size!, id: sizeId },
      },
    },
  })),

  on(CableActions.setSizeIsAuto, (state, { sizeIsAuto }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        size: { ...state.cableEntity?.currentState?.size!, isAuto: sizeIsAuto },
      },
    },
  })),

  on(CableActions.setReducedNeutral, (state, { reducedNeutral }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cableNeutralSetting: {
          ...state.cableEntity?.currentState?.cableNeutralSetting!,
          reducedNeutral: reducedNeutral,
        },
      },
    },
  })),

  on(CableActions.setReducedNeutralSizeId, (state, { reducedNeutralSizeId }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cableNeutralSetting: {
          ...state.cableEntity?.currentState?.cableNeutralSetting!,
          reducedNeutralSizeId: reducedNeutralSizeId,
        },
      },
    },
  })),

  on(CableActions.setCompliesTo5226201Or5226204, (state, { compliesTo5226201Or5226204 }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        complianceRules: {
          ...state.cableEntity?.currentState?.complianceRules!,
          concealedInCeilingsOrFloorsComplianceRule: {
            ...state.cableEntity?.currentState?.complianceRules?.concealedInCeilingsOrFloorsComplianceRule!,
            compliesTo5226201Or5226204: compliesTo5226201Or5226204,
          },
        },
      },
    },
  })),

  on(CableActions.setCompliesTo5226202Or5226203, (state, { compliesTo5226202Or5226203 }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        complianceRules: {
          ...state.cableEntity?.currentState?.complianceRules!,
          concealedInWallsOrPartitionsComplianceRule: {
            ...state.cableEntity?.currentState?.complianceRules?.concealedInWallsOrPartitionsComplianceRule!,
            compliesTo5226202Or5226203: compliesTo5226202Or5226203,
          },
        },
      },
    },
  })),

  on(CableActions.setCompliesTo5226204, (state, { compliesTo5226204 }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        complianceRules: {
          ...state.cableEntity?.currentState?.complianceRules!,
          concealedInWallsOrPartitionsComplianceRule: {
            ...state.cableEntity?.currentState?.complianceRules?.concealedInWallsOrPartitionsComplianceRule!,
            compliesTo5226204: compliesTo5226204,
          },
        },
      },
    },
  })),

  on(CableActions.setMaxDisconnectionTimeMode, (state, { maxDisconnectionTimeMode }) => {
    //console.log("CableActions.setMaxDisconnectionTimeMode -> inside cable.reducer.ts");
    return {
      ...state,
      cableEntity: {
        ...state.cableEntity,
        currentState: {
          ...state.cableEntity?.currentState,
          earthFaultDisconnectionTime: {
            ...state.cableEntity?.currentState?.earthFaultDisconnectionTime!,
            maxDisconnectionTimeMode: maxDisconnectionTimeMode,
          },
        },
      },
    };
  }),

  on(CableActions.setDisconnectionTime, (state, { disconnectionTime }) => {
    //console.log("CableActions.setDisconnectionTime -> inside cable.reducer.ts");
    return {
      ...state,
      cableEntity: {
        ...state.cableEntity,
        currentState: {
          ...state.cableEntity?.currentState,
          earthFaultDisconnectionTime: {
            ...state.cableEntity?.currentState?.earthFaultDisconnectionTime!,
            disconnectionTime: disconnectionTime,
          },
        },
      },
    };
  }),

  on(CableActions.setNoInParallel, (state, { noInParallel }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        parallelCablesSettings: {
          ...state.cableEntity?.currentState?.parallelCablesSettings!,
          noInParallel: noInParallel,
        },
      },
    },
  })),

  on(CableActions.setIsSpacedMoreThanTwo, (state, { isSpacedMoreThanTwo }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        parallelCablesSettings: {
          ...state.cableEntity?.currentState?.parallelCablesSettings!,
          isSpacedMoreThanTwo: isSpacedMoreThanTwo,
        },
      },
    },
  })),

  on(CableActions.setNoGroupedCircuits, (state, { noGroupedCircuits }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        groupedCablesSettings: {
          ...state.cableEntity?.currentState?.groupedCablesSettings!,
          noInGroup: noGroupedCircuits,
        },
      },
    },
  })),

  on(CableActions.setLiableToSimOverload, (state, { isLiableToSimOverload }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        groupedCablesSettings: {
          ...state.cableEntity?.currentState?.groupedCablesSettings!,
          isSimultaneousOverload: isLiableToSimOverload,
        },
      },
    },
  })),

  on(CableActions.setGroupingArrangement, (state, { groupingArrangement }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        groupedCablesSettings: {
          ...state.cableEntity?.currentState?.groupedCablesSettings!,
          groupingArrangement: groupingArrangement,
        },
      },
    },
  })),

  on(CableActions.setNoOfSupports, (state, { noOfSupports }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        groupedCablesSettings: {
          ...state.cableEntity?.currentState?.groupedCablesSettings!,
          noOfSupports: noOfSupports,
        },
      },
    },
  })),
  on(CableActions.setSpacing, (state, { spacing }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        groupedCablesSettings: {
          ...state.cableEntity?.currentState?.groupedCablesSettings!,
          spacing: spacing,
        },
      },
    },
  })),

  on(CableActions.setSeparateCpc, (state, { separateCpc }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cpc: {
          ...state.cableEntity?.currentState?.cpc,
          separateConductor: separateCpc,
        },
      },
    },
  })),

  on(CableActions.setIntegralCpc, (state, { integralCpc }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cpc: {
          ...state.cableEntity?.currentState?.cpc,
          integralConductor: integralCpc,
        },
      },
    },
  })),

  on(CableActions.setArmouredCpc, (state, { armouredCpc }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cpc: {
          ...state.cableEntity?.currentState?.cpc,
          armouredConductor: armouredCpc,
        },
      },
    },
  })),

  on(CableActions.setSheathedCpc, (state, { sheathedCpc }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cpc: {
          ...state.cableEntity?.currentState?.cpc,
          sheathedConductor: sheathedCpc,
        },
      },
    },
  })),

  on(CableActions.setEarthCpc, (state, { earthCpc }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cpc: {
          ...state.cableEntity?.currentState?.cpc,
          earthConductor: earthCpc,
        },
      },
    },
  })),

  on(CableActions.setMetallicConduitCpc, (state, { metallicConduitCpc }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cpc: {
          ...state.cableEntity?.currentState?.cpc,
          metallicConduit: metallicConduitCpc,
        },
      },
    },
  })),

  on(CableActions.setMetallicTrunkingCpc, (state, { metallicTrunkingCpc }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cpc: {
          ...state.cableEntity?.currentState?.cpc,
          metallicTrunking: metallicTrunkingCpc,
        },
      },
    },
  })),

  on(CableActions.initCpc, (state) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        cpc: {},
      },
    },
  })),

  on(CableActions.updateConduitTrunkingMaterial, (state, { ctMat }) => ({
    ...state,
    cableEntity: {
      ...state.cableEntity,
      currentState: {
        ...state.cableEntity?.currentState,
        conduitTrunkingMaterial: ctMat,
      },
    },
  })),

  on(CableActions.setApplyingStatus, (state, { isApplying }) => ({ ...state, isApplying: isApplying })),

// =======================================================================================================================================

  on(DetailsActions.detailsInvalid, (state: CableState, { validationGroup, controlName }) => ({
    ...state,
    validationErrors: {
      ...state.validationErrors,
      ['Details']: {
        ...(state.validationErrors['Details'] ?? {}),
        [`${validationGroup}.${controlName}`]: true,
      },
    },
  })),
  on(DetailsActions.detailsValid, (state: CableState, { validationGroup, controlName }) => ({
    ...state,
    validationErrors: {
      ...state.validationErrors,
      ['Details']: (
        ({[`${validationGroup}.${controlName}`]: removedKey, ...remainingDictionary }) => remainingDictionary
      )(state.validationErrors['Details'] ?? {}),
    },
  })),

// =======================================================================================================================================

  on(ConnectionActions.connectionInvalid, (state: CableState, { validationGroup, controlName }) => ({
    ...state,
    validationErrors: {
      ...state.validationErrors,
      ['Connection']: {
        ...(state.validationErrors['Connection'] ?? {}),
        [`${validationGroup}.${controlName}`]: true,
      },
    },
  })),
  on(ConnectionActions.connectionValid, (state: CableState, { validationGroup, controlName }) => ({
    ...state,
    validationErrors: {
      ...state.validationErrors,
      ['Connection']: (
        ({[`${validationGroup}.${controlName}`]: removedKey, ...remainingDictionary }) => remainingDictionary
      )(state.validationErrors['Connection'] ?? {}),
    },
  })),

// =======================================================================================================================================

on(GroupingActions.groupingInvalid, (state: CableState, { validationGroup, controlName }) => ({
  ...state,
  validationErrors: {
    ...state.validationErrors,
    ['Grouping']: {
      ...(state.validationErrors['Grouping'] ?? {}),
      [`${validationGroup}.${controlName}`]: true,
    },
  },
})),
on(GroupingActions.groupingValid, (state: CableState, { validationGroup, controlName }) => ({
  ...state,
  validationErrors: {
    ...state.validationErrors,
    ['Grouping']: (
      ({[`${validationGroup}.${controlName}`]: removedKey, ...remainingDictionary }) => remainingDictionary
    )(state.validationErrors['Grouping'] ?? {}),
  },
})),

// =======================================================================================================================================

on(LegacyActions.legacyInvalid, (state: CableState) => ({
  ...state,
  validationErrors: {
    ...state.validationErrors,
    ['Legacy']: {
      ...(state.validationErrors['Legacy'] ?? {}),
      ['Legacy']: true,
    },
  },
})),
on(LegacyActions.legacyValid, (state: CableState) => ({
  ...state,
  validationErrors: {
    ...state.validationErrors,
    ['Legacy']: (
      ({['Legacy']: removedKey, ...remainingDictionary }) => remainingDictionary
    )(state.validationErrors['Legacy'] ?? {}),
  },
})),

// =======================================================================================================================================
);

export function cableReducer(state: CableState | undefined, action: Action) {
  return reducer(state, action);
}