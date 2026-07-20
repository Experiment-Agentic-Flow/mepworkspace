import { createAction, props } from '@ngrx/store';
import { DistributionBoardEntity, DiversityMode, ViewDistributionBoard } from './distributionboard.models';
import {
  ApplyResponse,
  ElectricalConnectionType,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';

export const getDbOptions = createAction('[Get Db Options]', props<{ projectId: string; dbId: string }>());
export const getDbOptionsSuccess = createAction(
  '[Get Db Options] Success',
  props<{ projectId: string; dbId: string; distributionBoard: DistributionBoardEntity }>()
);
export const getDbOptionsFailure = createAction('[Get Db Options] Failure', props<{ error: any }>());

export const updateDbOptions = createAction(
  '[Update Db Options]',
  props<{ projectId: string; dbId: string; distributionBoard: ViewDistributionBoard }>()
);
export const updateDbOptionsSuccess = createAction(
  '[Update Db Options] Success',
  props<{ distributionBoard: DistributionBoardEntity }>()
);
export const updateDbOptionsFailure = createAction('[Update Db Options] Failure', props<{ error: any }>());

export const applyDbChanges = createAction(
  '[Apply Db Changes]',
  props<{ projectId: string; dbId: string; distributionBoard: ViewDistributionBoard }>()
);
export const applyDbChangesSuccess = createAction(
  '[Apply Db Changes] Success',
  props<{ applyResponse: ApplyResponse }>()
);
export const applyDbChangesFailure = createAction('[Apply Db Changes] Failure', props<{ error: any }>());
export const emitDbTriggeredEvents = createAction('[Emit DB Triggered Events]', props<{ eventIds: string[] }>());
export const emitDbTriggeredEventsSuccess = createAction('[Emit DB Triggered Events] Success');
export const emitDbTriggeredEventsFailure = createAction('[Emit DB Triggered Events] Failure');

export const setNoOfWays = createAction('[Set Db No Of Ways]', props<{ noOfWays: number }>());
export const setConnectionType = createAction(
  '[Set Db ConnectionType]',
  props<{ connectionType: ElectricalConnectionType }>()
);
export const setInvalidNoOfWays = createAction('[Set Invalid Db No Of Ways]', props<{ noOfWays: number }>());

export const setDiversityMode = createAction('[Set Db Diversity Mode]', props<{ diversityMode: DiversityMode }>());
export const setManualDiversityL1 = createAction(
  '[Set Db Manual Diversity L1]',
  props<{ manualDiversityL1: number }>()
);
export const setManualDiversityL2 = createAction(
  '[Set Db Manual Diversity L2]',
  props<{ manualDiversityL2: number }>()
);
export const setManualDiversityL3 = createAction(
  '[Set Db Manual Diversity L3]',
  props<{ manualDiversityL3: number }>()
);
export const setLockManualDiversity = createAction(
  '[Set Db Lock Manual Diversity]',
  props<{ lockManualDiversity: boolean }>()
);

export const setLoadCurrentL1 = createAction('[Set Db Load Current L1]', props<{ loadCurrentL1: number }>());
export const setLoadCurrentL2 = createAction('[Set Db Load Current L2]', props<{ loadCurrentL2: number }>());
export const setLoadCurrentL3 = createAction('[Set Db Load Current L3]', props<{ loadCurrentL3: number }>());
export const setLockDefinedLoad = createAction('[Set Db Lock Defined Load]', props<{ lockDefinedLoad: boolean }>());

export const setPowerFactorL1 = createAction('[Set Db Power Factor L1]', props<{ powerFactorL1: number }>());
export const setPowerFactorL2 = createAction('[Set Db Power Factor L2]', props<{ powerFactorL2: number }>());
export const setPowerFactorL3 = createAction('[Set Db Power Factor L3]', props<{ powerFactorL3: number }>());

export const setThirdHarmonicL1 = createAction('[Set Db Third Harmonic L1]', props<{ thirdHarmonicL1: number }>());
export const setThirdHarmonicL2 = createAction('[Set Db Third Harmonic L2]', props<{ thirdHarmonicL2: number }>());
export const setThirdHarmonicL3 = createAction('[Set Db Third Harmonic L3]', props<{ thirdHarmonicL3: number }>());

export const setLocalDemandThreshold = createAction(
  '[Set Db Local Demand Threshold]',
  props<{ localDemandThreshold: number }>()
);
export const setVoltageDropReserve = createAction(
  '[Set Db Voltage Drop Reserve]',
  props<{ voltageDropReserve: number }>()
);

export const validityChecked = createAction(
  '[Distribution Board Settings] Validity Checked',
  props<{ isValid: boolean; validationSection: string; validationGroup: string; validationName: string }>()
);
export const groupValidityAsserted = createAction(
  '[Distribution Board Settings] Group Validity Asserted',
  props<{ validationSection: string; validationGroup: string }>()
);
