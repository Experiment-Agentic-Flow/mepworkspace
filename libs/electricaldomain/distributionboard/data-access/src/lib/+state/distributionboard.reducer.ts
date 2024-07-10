import { createReducer, on, Action } from '@ngrx/store';

import * as DistributionBoardActions from './distributionboard.actions';
import { DistributionBoardEntity } from './distributionboard.models';
import { ButtonStatus, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

export const DISTRIBUTIONBOARD_FEATURE_KEY = 'db';

export interface DistributionBoardState extends DistributionBoardEntity, ButtonStatus {
  projectId?: string | undefined;
  dbId?: string;
  loaded: boolean;
  error?: string | null;
  distributionBoardEntity?: DistributionBoardEntity
}

export interface DistributionBoardPartialState {
  readonly [DISTRIBUTIONBOARD_FEATURE_KEY]: DistributionBoardState;
}

export const initialDistributionBoardState: DistributionBoardState = {
  // set initial required properties
  loaded: false,
  isApplyEnabled: false,
  isApplying: false
};

const reducer = createReducer(
  initialDistributionBoardState,
  
  on(DistributionBoardActions.getDbOptions, (state) => ({ ...state, loaded: false, error: null, isApplyEnabled: false })),
  on(DistributionBoardActions.getDbOptionsSuccess, (state, { projectId, dbId, distributionBoard }) => ({
    ...state,
    projectId: projectId,
    dbId: dbId,
    loaded: true,
    isApplyEnabled: true,
    distributionBoardEntity: distributionBoard
  })),
  on(DistributionBoardActions.getDbOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true, isApplyEnabled: false })),

  on(DistributionBoardActions.updateDbOptions, (state) => ({ ...state, loaded: false, error: null, isApplyEnabled: false })),
  on(DistributionBoardActions.updateDbOptionsSuccess, (state, { distributionBoard }) => ({
    ...state,
    loaded: true,
    distributionBoardEntity: distributionBoard,
    isApplyEnabled: true
  })),
  on(DistributionBoardActions.updateDbOptionsFailure, (state, { error }) => ({ ...state, error, loaded: true, isApplyEnabled: false })),

  on(DistributionBoardActions.applyDbChanges, (state) => ({ ...state, loaded: false, error: null, isApplyEnabled: false, isApplying: true })),
  on(DistributionBoardActions.applyDbChangesSuccess, (state, { applyResponse }) => ({
    ...state,
    loaded: true,
    isApplyEnabled: true,
    isApplying: false,
    applySuccess: applyResponse.success,
    applyErrors: applyResponse.errors
  })),
  on(DistributionBoardActions.applyDbChangesFailure, (state, { error }) => ({ ...state, error: error, loaded: true, isApplyEnabled: false, isApplying: false })),

  on(DistributionBoardActions.setNoOfWays, (state, { noOfWays }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState,
        noOfWays: noOfWays
      }
    }
  })),

  on(DistributionBoardActions.setDiversityMode, (state, { diversityMode }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, diversity:
          { ...state.distributionBoardEntity?.currentState?.diversity, diversityMode: diversityMode }
      }
    }
  })),

  on(DistributionBoardActions.setManualDiversityL1, (state, { manualDiversityL1 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            threePhaseOrSinglePhaseA: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA,
              manualDiversity: manualDiversityL1
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setManualDiversityL2, (state, { manualDiversityL2 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            singlePhaseB: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.singlePhaseB,
              manualDiversity: manualDiversityL2
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setManualDiversityL3, (state, { manualDiversityL3 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            singlePhaseC: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.singlePhaseC,
              manualDiversity: manualDiversityL3
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setLockManualDiversity, (state, { lockManualDiversity }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity, lockManualDiversity: lockManualDiversity
        }
      }
    }
  })),

  on(DistributionBoardActions.setLoadCurrentL1, (state, { loadCurrentL1 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState,
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            threePhaseOrSinglePhaseA: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA,
              loadCurrent: loadCurrentL1
            }
          }
        }
      }
    }
  }
  )),

  on(DistributionBoardActions.setLoadCurrentL2, (state, { loadCurrentL2 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            singlePhaseB: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.singlePhaseB,
              loadCurrent: loadCurrentL2
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setLoadCurrentL3, (state, { loadCurrentL3 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            singlePhaseC: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.singlePhaseC,
              loadCurrent: loadCurrentL3
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setLockDefinedLoad, (state, { lockDefinedLoad }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity, lockDefinedLoads: lockDefinedLoad
        }
      }
    }
  })),

  on(DistributionBoardActions.setPowerFactorL1, (state, { powerFactorL1 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            threePhaseOrSinglePhaseA: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA,
              powerFactor: powerFactorL1
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setPowerFactorL2, (state, { powerFactorL2 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            singlePhaseB: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.singlePhaseB,
              powerFactor: powerFactorL2
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setPowerFactorL3, (state, { powerFactorL3 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            singlePhaseC: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.singlePhaseC,
              powerFactor: powerFactorL3
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setThirdHarmonicL1, (state, { thirdHarmonicL1 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            threePhaseOrSinglePhaseA: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA,
              thirdHarmonic: thirdHarmonicL1
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setThirdHarmonicL2, (state, { thirdHarmonicL2 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            singlePhaseB: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.singlePhaseB,
              thirdHarmonic: thirdHarmonicL2
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setThirdHarmonicL3, (state, { thirdHarmonicL3 }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, 
        diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity,
          diversityBreakdownByPhase: {
            ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase,
            singlePhaseC: {
              ...state.distributionBoardEntity?.currentState?.diversity?.diversityBreakdownByPhase?.singlePhaseC,
              thirdHarmonic: thirdHarmonicL3
            }
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setLocalDemandThreshold, (state, { localDemandThreshold }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity, demandThreshold: {
            ...state.distributionBoardEntity?.currentState?.diversity?.demandThreshold, localDemandThreshold : localDemandThreshold
          }
        }
      }
    }
  })),

  on(DistributionBoardActions.setVoltageDropReserve, (state, { voltageDropReserve }) => ({
    ...state,
    distributionBoardEntity:
    {
      ...state.distributionBoardEntity,
      currentState:
      {
        ...state.distributionBoardEntity?.currentState, diversity:
        {
          ...state.distributionBoardEntity?.currentState?.diversity, voltageDropReserveInPercent: voltageDropReserve
        }
      }
    }
  })),

  on(DistributionBoardActions.setConnectionType, (state, { connectionType }) => (
    {
      ...state,
      distributionBoardEntity: {
        ...state.distributionBoardEntity,
        currentState: {
          ...state.distributionBoardEntity?.currentState,
          connectionType: connectionType
        }

      }
    }
  )),

  on(DistributionBoardActions.setApplyEnabled, (state, { isApplyEnabled }) => ({ ...state, isApplyEnabled: isApplyEnabled })),

);

export function distributionBoardReducer(state: DistributionBoardState | undefined, action: Action) {
  return reducer(state, action);
}
