import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as DistributionBoardActions from './distributionboard.actions';
import * as DistributionBoardSelectors from './distributionboard.selectors';
import { Diversity, DiversityMode, ViewDistributionBoard } from './distributionboard.models';
import { Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Injectable()
export class DistributionBoardFacade {
  private readonly store = inject(Store);

  projectId$ = this.store.pipe(select(DistributionBoardSelectors.projectId));
  dbId$ = this.store.pipe(select(DistributionBoardSelectors.dbId));
  distributionBoard$ = this.store.pipe(select(DistributionBoardSelectors.distributionBoard));
  isLoaded$ = this.store.pipe(select(DistributionBoardSelectors.isLoaded));
  phase$ = this.store.pipe(select(DistributionBoardSelectors.phase));
  phaseOptions$ = this.store.pipe(select(DistributionBoardSelectors.phaseOptions));
  applyEnabled$ = this.store.pipe(select(DistributionBoardSelectors.isApplyEnabled));
  applying$ = this.store.pipe(select(DistributionBoardSelectors.isApplying));
  noOfWays$ = this.store.pipe(select(DistributionBoardSelectors.noOfWays));
  noOfWaysOptions$ = this.store.pipe(select(DistributionBoardSelectors.noOfWaysOptions));
  diversity$ = this.store.pipe(select(DistributionBoardSelectors.diversity));
  diversityOptions$ = this.store.pipe(select(DistributionBoardSelectors.diversityOptions));

  getDbOptions(projectId: string, dbId: string): void {
    this.store.dispatch(DistributionBoardActions.getDbOptions({ projectId, dbId }));
  }

  applyDbChanges(projectId: string, dbId: string, distributionBoard: ViewDistributionBoard): void {
    this.store.dispatch(DistributionBoardActions.applyDbChanges({projectId, dbId, distributionBoard}));
  }

  updatePhase(phase: Phase) : void {
    this.store.dispatch(DistributionBoardActions.setPhase({phase}));
  }

  updateNoOfWays(noOfWays: number) : void {
    this.store.dispatch(DistributionBoardActions.setNoOfWays({noOfWays}));
  }

  updateApplyEnable(isApplyEnabled: boolean): void {
    this.store.dispatch(DistributionBoardActions.setApplyEnabled({isApplyEnabled}))
  }

  updateDiversityMode(diversityMode: DiversityMode): void {
    this.store.dispatch(DistributionBoardActions.setDiversityMode({diversityMode}))
  }

  updateManualDiversity(diversity: Diversity): void {
    this.store.dispatch(DistributionBoardActions.setManualDiversity({diversity}))
  }
}
