import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';

import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import * as DistributionBoardActions from './distributionboard.actions';
import * as DistributionBoardSelectors from './distributionboard.selectors';
import { DiversityMode, ViewDistributionBoard } from './distributionboard.models';
import { ElectricalConnectionType } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Injectable()
export class DistributionBoardFacade {
  private readonly store = inject(Store);

  projectId$ = this.store.pipe(select(DistributionBoardSelectors.projectId));
  dbId$ = this.store.pipe(select(DistributionBoardSelectors.dbId));
  distributionBoard$ = this.store.pipe(select(DistributionBoardSelectors.distributionBoard));
  isLoaded$ = this.store.pipe(select(DistributionBoardSelectors.isLoaded));
  applyEnabled$ = this.store.pipe(select(DistributionBoardSelectors.isApplyEnabled));
  applying$ = this.store.pipe(select(DistributionBoardSelectors.isApplying));
  noOfWays$ = this.store.pipe(select(DistributionBoardSelectors.noOfWays));
  noOfWaysOptions$ = this.store.pipe(select(DistributionBoardSelectors.noOfWaysOptions));
  diversity$ = this.store.pipe(select(DistributionBoardSelectors.diversity));
  diversityOptions$ = this.store.pipe(select(DistributionBoardSelectors.diversityOptions));
  circuits$ = this.store.pipe(select(DistributionBoardSelectors.circuits));
  connectionType$ = this.store.pipe(select(DistributionBoardSelectors.connectionType));
  connectionTypeOptions$ = this.store.pipe(select(DistributionBoardSelectors.connectionTypeOpts));

  hasDetailsValidationErrorsSignal = this.store.selectSignal(
    DistributionBoardSelectors.selectHasDetailsValidationErrors
  );
  hasBoardLoadingMethodValidationErrorsSignal = this.store.selectSignal(
    DistributionBoardSelectors.selectHasBoardLoadingMethodValidationErrors
  );

  isInputEnabledSignal = this.store.selectSignal(DistributionBoardSelectors.selectIsInputEnabled);
  isApplyEnabledSignal = this.store.selectSignal(DistributionBoardSelectors.isApplyEnabled);

  getDbOptions(projectId: string, dbId: string): void {
    this.store.dispatch(DistributionBoardActions.getDbOptions({ projectId, dbId }));
  }

  applyDbChanges(projectId: string, dbId: string, distributionBoard: ViewDistributionBoard): void {
    this.store.dispatch(DistributionBoardActions.applyDbChanges({ projectId, dbId, distributionBoard }));
  }

  updateConnectionType(connectionType: ElectricalConnectionType) {
    this.store.dispatch(DistributionBoardActions.setConnectionType({ connectionType }));
  }

  updateNoOfWays(noOfWays: number): void {
    this.store.dispatch(DistributionBoardActions.setNoOfWays({ noOfWays }));
  }

  updateDiversityMode(diversityMode: DiversityMode): void {
    this.store.dispatch(DistributionBoardActions.setDiversityMode({ diversityMode }));
  }

  updateManualDiversityL1(manualDiversityL1: number): void {
    this.store.dispatch(DistributionBoardActions.setManualDiversityL1({ manualDiversityL1 }));
  }

  updateManualDiversityL2(manualDiversityL2: number): void {
    this.store.dispatch(DistributionBoardActions.setManualDiversityL2({ manualDiversityL2 }));
  }

  updateManualDiversityL3(manualDiversityL3: number): void {
    this.store.dispatch(DistributionBoardActions.setManualDiversityL3({ manualDiversityL3 }));
  }

  updateLockManualDiversity(lockManualDiversity: boolean): void {
    this.store.dispatch(DistributionBoardActions.setLockManualDiversity({ lockManualDiversity }));
  }

  updateLoadCurrentL1(loadCurrentL1: number): void {
    this.store.dispatch(DistributionBoardActions.setLoadCurrentL1({ loadCurrentL1 }));
  }

  updateLoadCurrentL2(loadCurrentL2: number): void {
    this.store.dispatch(DistributionBoardActions.setLoadCurrentL2({ loadCurrentL2 }));
  }

  updateLoadCurrentL3(loadCurrentL3: number): void {
    this.store.dispatch(DistributionBoardActions.setLoadCurrentL3({ loadCurrentL3 }));
  }

  updateLockDefinedLoad(lockDefinedLoad: boolean): void {
    this.store.dispatch(DistributionBoardActions.setLockDefinedLoad({ lockDefinedLoad }));
  }

  updatePowerFactorL1(powerFactorL1: number): void {
    this.store.dispatch(DistributionBoardActions.setPowerFactorL1({ powerFactorL1 }));
  }

  updatePowerFactorL2(powerFactorL2: number): void {
    this.store.dispatch(DistributionBoardActions.setPowerFactorL2({ powerFactorL2 }));
  }

  updatePowerFactorL3(powerFactorL3: number): void {
    this.store.dispatch(DistributionBoardActions.setPowerFactorL3({ powerFactorL3 }));
  }

  updateThirdHarmonicL1(thirdHarmonicL1: number): void {
    this.store.dispatch(DistributionBoardActions.setThirdHarmonicL1({ thirdHarmonicL1 }));
  }

  updateThirdHarmonicL2(thirdHarmonicL2: number): void {
    this.store.dispatch(DistributionBoardActions.setThirdHarmonicL2({ thirdHarmonicL2 }));
  }

  updateThirdHarmonicL3(thirdHarmonicL3: number): void {
    this.store.dispatch(DistributionBoardActions.setThirdHarmonicL3({ thirdHarmonicL3 }));
  }

  updateLocalDemandThreshold(localDemandThreshold: number): void {
    this.store.dispatch(DistributionBoardActions.setLocalDemandThreshold({ localDemandThreshold }));
  }

  updateVoltageDropReserve(voltageDropReserve: number): void {
    this.store.dispatch(DistributionBoardActions.setVoltageDropReserve({ voltageDropReserve }));
  }

  updateDetailsValidationErrors(isValid: boolean, validationGroup: string, validationName: string): void {
    this.store.dispatch(
      DistributionBoardActions.validityChecked({
        isValid: isValid,
        validationSection: CommonConstants.Details,
        validationGroup: validationGroup,
        validationName: validationName,
      })
    );
  }

  updateBoardLoadingMethodValidationErrors(isValid: boolean, validationGroup: string, validationName: string): void {
    this.store.dispatch(
      DistributionBoardActions.validityChecked({
        isValid: isValid,
        validationSection: CommonConstants.BoardLoadingMethod,
        validationGroup: validationGroup,
        validationName: validationName,
      })
    );
  }

  clearBoardLoadingMethodValidationErrors(validationGroup: string): void {
    this.store.dispatch(
      DistributionBoardActions.groupValidityAsserted({
        validationSection: CommonConstants.BoardLoadingMethod,
        validationGroup: validationGroup,
      })
    );
  }

  updateInvalidNoOfWays(noOfWays: number): void {
    this.store.dispatch(DistributionBoardActions.setInvalidNoOfWays({ noOfWays }));
  }

  diversityOptionsSignal = this.store.selectSignal(DistributionBoardSelectors.diversityOptions);
}
