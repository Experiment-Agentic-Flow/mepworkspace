import { createAction, props } from '@ngrx/store';
import { DistributionBoardEntity, Diversity, DiversityMode, ViewDistributionBoard } from './distributionboard.models';
import { ApplyResponse, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

export const getDbOptions = createAction('[Get Db Options]', props<{projectId: string, dbId: string}>());
export const getDbOptionsSuccess = createAction('[Get Db Options] Success', props<{projectId: string, dbId: string, distributionBoard: DistributionBoardEntity}>());
export const getDbOptionsFailure = createAction('[Get Db Options] Failure', props<{error: any}>());

export const updateDbOptions = createAction('[Update Db Options]', props<{projectId: string, dbId: string, distributionBoard: ViewDistributionBoard}>());
export const updateDbOptionsSuccess = createAction('[Update Db Options] Success', props<{distributionBoard: DistributionBoardEntity}>());
export const updateDbOptionsFailure = createAction('[Update Db Options] Failure', props<{error: any}>());

export const applyDbChanges = createAction('[Apply Db Changes]', props<{projectId: string, dbId: string, distributionBoard: ViewDistributionBoard}>());
export const applyDbChangesSuccess = createAction('[Apply Db Changes] Success', props<{applyResponse: ApplyResponse}>());
export const applyDbChangesFailure = createAction('[Apply Db Changes] Failure', props<{error: any}>());

export const setPhase = createAction('[Set Db Phase]', props<{ phase: Phase }>());
export const setNoOfWays = createAction('[Set Db No Of Ways]', props<{ noOfWays: number}>());

export const setDiversityMode = createAction('[Set Db Diversity Mode]', props<{ diversityMode: DiversityMode }>());
export const setManualDiversity = createAction('[Set Db Manual Diversity]', props<{ diversity: Diversity }>());

export const setApplyEnabled = createAction('[Enable Db Apply button]', props<{isApplyEnabled: boolean}>());