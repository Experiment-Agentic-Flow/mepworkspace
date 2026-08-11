import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import {
  isNumberValid,
  numberValidationErrorShort,
} from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import {
  BoardDiversityOptions,
  Diversity,
  DiversityBreakdownByPhaseOptions,
  DiversityMode,
  DiversityOptions,
} from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-db-diversity',
  imports: [CommonModule, FormsModule, MatChipsModule, TranslocoDirective],
  templateUrl: './distributionboard-diversity.component.html',
  styleUrls: ['./distributionboard-diversity.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DistributionboardDiversityComponent {
  static validationGroup: string = CommonConstants.Diversity;

  readonly manualDiversityL1InputName: string = CommonConstants.manualDiversityL1;
  readonly manualDiversityL2InputName: string = CommonConstants.manualDiversityL2;
  readonly manualDiversityL3InputName: string = CommonConstants.manualDiversityL3;
  readonly loadCurrentL1InputName: string = CommonConstants.loadCurrentL1;
  readonly loadCurrentL2InputName: string = CommonConstants.loadCurrentL2;
  readonly loadCurrentL3InputName: string = CommonConstants.loadCurrentL3;
  readonly powerFactorL1InputName: string = CommonConstants.powerFactorL1;
  readonly powerFactorL2InputName: string = CommonConstants.powerFactorL2;
  readonly powerFactorL3InputName: string = CommonConstants.powerFactorL3;
  readonly thirdHarmonicL1InputName: string = CommonConstants.thirdHarmonicL1;
  readonly thirdHarmonicL2InputName: string = CommonConstants.thirdHarmonicL2;
  readonly thirdHarmonicL3InputName: string = CommonConstants.thirdHarmonicL3;

  isInputEnabledSignal: Signal<boolean>;

  diversityOptions$: Observable<DiversityOptions | undefined>;

  diversity: Diversity | null = null;

  constructor(
    private distributionBoardFacade: DistributionBoardFacade,
    private translocoService: TranslocoService
  ) {
    this.isInputEnabledSignal = distributionBoardFacade.isInputEnabledSignal;

    distributionBoardFacade.diversity$.pipe(takeUntilDestroyed()).subscribe((diversity) => {
      if (
        !diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA ||
        !diversity?.diversityBreakdownByPhase?.singlePhaseB ||
        !diversity?.diversityBreakdownByPhase?.singlePhaseC
      ) {
        this.diversity = null;
        return;
      }

      this.diversity = diversity;

      this.diversity.diversityBreakdownByPhase = diversity.diversityBreakdownByPhase;

      this.diversity.diversityBreakdownByPhase.threePhaseOrSinglePhaseA =
        diversity.diversityBreakdownByPhase.threePhaseOrSinglePhaseA;

      this.diversity.diversityBreakdownByPhase.singlePhaseB = diversity.diversityBreakdownByPhase.singlePhaseB;

      this.diversity.diversityBreakdownByPhase.singlePhaseC = diversity.diversityBreakdownByPhase.singlePhaseC;
    });

    this.diversityOptions$ = distributionBoardFacade.diversityOptions$;

    this.setStyles();
  }

  get manualDiversityL1(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity ?? null;
  }
  set manualDiversityL1(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA) {
      this.diversity.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity =
        value !== null ? value : undefined;
    }
  }

  get manualDiversityL2(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.singlePhaseB?.manualDiversity ?? null;
  }
  set manualDiversityL2(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.singlePhaseB) {
      this.diversity.diversityBreakdownByPhase.singlePhaseB.manualDiversity = value !== null ? value : undefined;
    }
  }

  get manualDiversityL3(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.singlePhaseC?.manualDiversity ?? null;
  }
  set manualDiversityL3(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.singlePhaseC) {
      this.diversity.diversityBreakdownByPhase.singlePhaseC.manualDiversity = value !== null ? value : undefined;
    }
  }

  get loadCurrentL1(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.loadCurrent ?? null;
  }
  set loadCurrentL1(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA) {
      this.diversity.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.loadCurrent =
        value !== null ? value : undefined;
    }
  }

  get loadCurrentL2(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.singlePhaseB?.loadCurrent ?? null;
  }
  set loadCurrentL2(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.singlePhaseB) {
      this.diversity.diversityBreakdownByPhase.singlePhaseB.loadCurrent = value !== null ? value : undefined;
    }
  }

  get loadCurrentL3(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.singlePhaseC?.loadCurrent ?? null;
  }
  set loadCurrentL3(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.singlePhaseC) {
      this.diversity.diversityBreakdownByPhase.singlePhaseC.loadCurrent = value !== null ? value : undefined;
    }
  }

  get powerFactorL1(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.powerFactor ?? null;
  }
  set powerFactorL1(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA) {
      this.diversity.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.powerFactor =
        value !== null ? value : undefined;
    }
  }

  get powerFactorL2(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.singlePhaseB?.powerFactor ?? null;
  }
  set powerFactorL2(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.singlePhaseB) {
      this.diversity.diversityBreakdownByPhase.singlePhaseB.powerFactor = value !== null ? value : undefined;
    }
  }

  get powerFactorL3(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.singlePhaseC?.powerFactor ?? null;
  }
  set powerFactorL3(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.singlePhaseC) {
      this.diversity.diversityBreakdownByPhase.singlePhaseC.powerFactor = value !== null ? value : undefined;
    }
  }

  get thirdHarmonicL1(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.thirdHarmonic ?? null;
  }
  set thirdHarmonicL1(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA) {
      this.diversity.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.thirdHarmonic =
        value !== null ? value : undefined;
    }
  }

  get thirdHarmonicL2(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.singlePhaseB?.thirdHarmonic ?? null;
  }
  set thirdHarmonicL2(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.singlePhaseB) {
      this.diversity.diversityBreakdownByPhase.singlePhaseB.thirdHarmonic = value !== null ? value : undefined;
    }
  }

  get thirdHarmonicL3(): number | null {
    return this.diversity?.diversityBreakdownByPhase?.singlePhaseC?.thirdHarmonic ?? null;
  }
  set thirdHarmonicL3(value: number | null) {
    if (this.diversity?.diversityBreakdownByPhase?.singlePhaseC) {
      this.diversity.diversityBreakdownByPhase.singlePhaseC.thirdHarmonic = value !== null ? value : undefined;
    }
  }

  setStyles(): void {
    const language = this.translocoService.getActiveLang();
    let diversityPropertyInputWidth: number;
    let manualDiversityItemAlignItems: string;
    switch (language) {
      case 'nl':
      case 'de':
        diversityPropertyInputWidth = 120;
        manualDiversityItemAlignItems = 'stretch';
        break;
      default:
        diversityPropertyInputWidth = 100;
        manualDiversityItemAlignItems = 'baseline';
        break;
    }

    document.documentElement.style.setProperty('--diversity-property-input-width', `${diversityPropertyInputWidth}px`);
    document.documentElement.style.setProperty('--manualdiversity-item-align-items', manualDiversityItemAlignItems);
  }

  getDiversityError(propertyName: string, numberOptions: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOptions);
  }

  onManualDiversityL1Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onManualDiversityL1EditComplete(manualDiversityL1: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity;

    if (!options) {
      return;
    }

    const isValid = this.isValid(manualDiversityL1, options);

    if (!this.diversity || !isValid) {
      return;
    }

    if (this.diversity.lockManualDiversity) {
      this.setManualDiversityForL1L2L3(manualDiversityL1!);
    } else {
      this.distributionBoardFacade.updateManualDiversityL1(manualDiversityL1!);
    }
  }

  onManualDiversityL2Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseB?.manualDiversity;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onManualDiversityL2EditComplete(manualDiversityL2: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseB?.manualDiversity;

    if (!options) {
      return;
    }

    const isValid = this.isValid(manualDiversityL2, options);

    if (!this.diversity || !isValid) {
      return;
    }

    this.distributionBoardFacade.updateManualDiversityL2(manualDiversityL2!);
  }

  onManualDiversityL3Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseC?.manualDiversity;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onManualDiversityL3EditComplete(manualDiversityL3: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseC?.manualDiversity;

    if (!options) {
      return;
    }

    const isValid = this.isValid(manualDiversityL3, options);

    if (!this.diversity || !isValid) {
      return;
    }

    this.distributionBoardFacade.updateManualDiversityL3(manualDiversityL3!);
  }

  updateDiversityMode(diversityMode: DiversityMode): void {
    this.distributionBoardFacade.updateDiversityMode(diversityMode);
  }

  isValid(value: number | null, numberOptions: NumberOptions): boolean {
    return isNumberValid(value, numberOptions);
  }

  showL1L2L3(diversityMode: DiversityMode, boardDiversityOptions: BoardDiversityOptions) {
    if (diversityMode === DiversityMode.Manual && boardDiversityOptions.manualDiversity!.available) {
      return true;
    } else if (
      diversityMode === DiversityMode.DefineLoad &&
      boardDiversityOptions.loadCurrent!.available &&
      boardDiversityOptions.powerFactor!.available &&
      boardDiversityOptions.thirdHarmonic!.available
    ) {
      return true;
    }
    return false;
  }

  showDiversityLabel(
    diversityMode: DiversityMode,
    diversityBreakdownByPhaseOptions: DiversityBreakdownByPhaseOptions | undefined
  ) {
    if (!diversityBreakdownByPhaseOptions) {
      return false;
    }

    return Object.values(diversityBreakdownByPhaseOptions).some(
      (phaseOption) => phaseOption && this.showL1L2L3(diversityMode, phaseOption)
    );
  }

  setManualDiversityForL1L2L3(diversityValue: number): void {
    this.distributionBoardFacade.updateManualDiversityL1(diversityValue);
    this.distributionBoardFacade.updateManualDiversityL2(diversityValue);
    this.distributionBoardFacade.updateManualDiversityL3(diversityValue);
  }

  disableL2andL3(diversity: Diversity, diversityOptions: DiversityOptions): boolean {
    if (this.checkDiversityAvailableForAll(diversity.diversityMode!, diversityOptions)) {
      if (diversity.diversityMode === DiversityMode.Manual) {
        return diversity.lockManualDiversity!;
      } else if (diversity.diversityMode === DiversityMode.DefineLoad) {
        return diversity.lockDefinedLoads!;
      }
      return false;
    } else {
      return false;
    }
  }

  lockDiversityChecked(diversity: Diversity): boolean {
    if (diversity.diversityMode === DiversityMode.Manual) {
      return diversity.lockManualDiversity!;
    } else if (diversity.diversityMode === DiversityMode.DefineLoad) {
      return diversity.lockDefinedLoads!;
    }
    return false;
  }

  onlockDiversity(lockDiversity: boolean, diversity: Diversity, diversityOptions: DiversityOptions) {
    if (diversity.diversityMode === DiversityMode.Manual) {
      this.onlockManualDiversity(lockDiversity, diversity, diversityOptions);
    } else if (diversity.diversityMode === DiversityMode.DefineLoad) {
      this.onlockDefinedLoadDiversity(lockDiversity, diversity, diversityOptions);
    }
  }

  onlockManualDiversity(lockManualDiversity: boolean, diversity: Diversity, diversityOptions: DiversityOptions) {
    this.distributionBoardFacade.updateLockManualDiversity(lockManualDiversity);

    if (
      !diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity ||
      !diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity
    ) {
      return;
    }

    const isValid = this.isValid(
      this.manualDiversityL1,
      diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity
    );

    const manualDiversityL1: number = isValid
      ? this.manualDiversityL1!
      : diversity.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity;

    if (lockManualDiversity && isValid) {
      this.setManualDiversityForL1L2L3(manualDiversityL1);
    }
  }

  onlockDefinedLoadDiversity(lockDefinedLoad: boolean, diversity: Diversity, diversityOptions: DiversityOptions) {
    this.distributionBoardFacade.updateLockDefinedLoad(lockDefinedLoad);
    if (lockDefinedLoad) {
      this.updateLoadCurrent(diversity, diversityOptions);
      this.updatePowerFactor(diversity, diversityOptions);
      this.updateThirdHarmonic(diversity, diversityOptions);
    }
  }

  updateLoadCurrent(diversity: Diversity, diversityOptions: DiversityOptions): boolean {
    let loadCurrentValue = this.loadCurrentL1;

    if (loadCurrentValue === null) {
      loadCurrentValue = diversity.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.loadCurrent ?? null;
    }

    if (
      this.isValid(
        loadCurrentValue!,
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.loadCurrent!
      )
    ) {
      this.setLoadCurrentForL1L2L3(loadCurrentValue!);
      return true;
    }

    return false;
  }

  updatePowerFactor(diversity: Diversity, diversityOptions: DiversityOptions): boolean {
    let powerFactorValue = this.powerFactorL1;

    if (powerFactorValue === null) {
      powerFactorValue = diversity.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.powerFactor ?? null;
    }

    if (
      this.isValid(
        powerFactorValue!,
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.powerFactor!
      )
    ) {
      this.setPowerFactorForL1L2L3(powerFactorValue!);
      return true;
    }

    return false;
  }

  updateThirdHarmonic(diversity: Diversity, diversityOptions: DiversityOptions): boolean {
    let thirdHarmonicValue = this.thirdHarmonicL1;

    if (thirdHarmonicValue === null) {
      thirdHarmonicValue = diversity.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.thirdHarmonic ?? null;
    }

    if (
      this.isValid(
        thirdHarmonicValue!,
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.thirdHarmonic!
      )
    ) {
      this.setThirdHarmonicForL1L2L3(thirdHarmonicValue!);
      return true;
    }

    return false;
  }

  checkDiversityAvailableForAll(diversityMode: DiversityMode, diversityOptions: DiversityOptions): boolean {
    if (diversityMode === DiversityMode.Manual) {
      return (
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.manualDiversity?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.manualDiversity?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.manualDiversity?.available!
      );
    } else if (diversityMode === DiversityMode.DefineLoad) {
      return (
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.loadCurrent?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.loadCurrent?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.loadCurrent?.available! &&
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.powerFactor?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.powerFactor?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.powerFactor?.available! &&
        diversityOptions.diversityBreakdownByPhase!.threePhaseOrSinglePhaseA!.thirdHarmonic?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseB!.thirdHarmonic?.available! &&
        diversityOptions.diversityBreakdownByPhase!.singlePhaseC!.thirdHarmonic?.available!
      );
    }
    return false;
  }

  isManualDiversity(diversity: Diversity): boolean {
    if (diversity.diversityMode === DiversityMode.Manual) {
      return true;
    } else {
      return false;
    }
  }

  setLoadCurrentForL1L2L3(loadCurrent: number): void {
    this.distributionBoardFacade.updateLoadCurrentL1(loadCurrent);
    this.distributionBoardFacade.updateLoadCurrentL2(loadCurrent);
    this.distributionBoardFacade.updateLoadCurrentL3(loadCurrent);
  }

  setPowerFactorForL1L2L3(powerFactor: number): void {
    this.distributionBoardFacade.updatePowerFactorL1(powerFactor);
    this.distributionBoardFacade.updatePowerFactorL2(powerFactor);
    this.distributionBoardFacade.updatePowerFactorL3(powerFactor);
  }

  setThirdHarmonicForL1L2L3(thirdHarmonic: number): void {
    this.distributionBoardFacade.updateThirdHarmonicL1(thirdHarmonic);
    this.distributionBoardFacade.updateThirdHarmonicL2(thirdHarmonic);
    this.distributionBoardFacade.updateThirdHarmonicL3(thirdHarmonic);
  }

  onLoadCurrentL1Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.loadCurrent;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onLoadCurrentL1EditComplete(loadCurrentL1: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.loadCurrent;

    if (!options) {
      return;
    }

    const isValid = this.isValid(loadCurrentL1, options);

    if (!this.diversity || !isValid) {
      return;
    }

    if (this.diversity.lockDefinedLoads) {
      this.setLoadCurrentForL1L2L3(loadCurrentL1!);
    } else {
      this.distributionBoardFacade.updateLoadCurrentL1(loadCurrentL1!);
    }
  }

  onLoadCurrentL2Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseB?.loadCurrent;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onLoadCurrentL2EditComplete(loadCurrentL2: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseB?.loadCurrent;

    if (!options) {
      return;
    }

    const isValid = this.isValid(loadCurrentL2, options);

    if (!this.diversity || !isValid) {
      return;
    }

    this.distributionBoardFacade.updateLoadCurrentL2(loadCurrentL2!);
  }

  onLoadCurrentL3Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseC?.loadCurrent;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onLoadCurrentL3EditComplete(loadCurrentL3: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseC?.loadCurrent;

    if (!options) {
      return;
    }

    const isValid = this.isValid(loadCurrentL3, options);

    if (!this.diversity || !isValid) {
      return;
    }

    this.distributionBoardFacade.updateLoadCurrentL3(loadCurrentL3!);
  }

  onPowerFactorL1Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.powerFactor;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onPowerFactorL1EditComplete(powerFactorL1: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.powerFactor;

    if (!options) {
      return;
    }

    const isValid = this.isValid(powerFactorL1, options);

    if (!this.diversity || !isValid) {
      return;
    }

    if (this.diversity.lockDefinedLoads) {
      this.setPowerFactorForL1L2L3(powerFactorL1!);
    } else {
      this.distributionBoardFacade.updatePowerFactorL1(powerFactorL1!);
    }
  }

  onPowerFactorL2Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseB?.powerFactor;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onPowerFactorL2EditComplete(powerFactorL2: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseB?.powerFactor;

    if (!options) {
      return;
    }

    const isValid = this.isValid(powerFactorL2, options);

    if (!this.diversity || !isValid) {
      return;
    }

    this.distributionBoardFacade.updatePowerFactorL2(powerFactorL2!);
  }

  onPowerFactorL3Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseC?.powerFactor;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onPowerFactorL3EditComplete(powerFactorL3: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseC?.powerFactor;

    if (!options) {
      return;
    }

    const isValid = this.isValid(powerFactorL3, options);

    if (!this.diversity || !isValid) {
      return;
    }

    this.distributionBoardFacade.updatePowerFactorL3(powerFactorL3!);
  }

  onThirdHarmonicL1Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.thirdHarmonic;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onThirdHarmonicL1EditComplete(thirdHarmonicL1: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.thirdHarmonic;

    if (!options) {
      return;
    }

    const isValid = this.isValid(thirdHarmonicL1, options);

    if (!this.diversity || !isValid) {
      return;
    }

    if (this.diversity.lockDefinedLoads) {
      this.setThirdHarmonicForL1L2L3(thirdHarmonicL1!);
    } else {
      this.distributionBoardFacade.updateThirdHarmonicL1(thirdHarmonicL1!);
    }
  }

  onThirdHarmonicL2Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseB?.thirdHarmonic;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onThirdHarmonicL2EditComplete(thirdHarmonicL2: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseB?.thirdHarmonic;

    if (!options) {
      return;
    }

    const isValid = this.isValid(thirdHarmonicL2, options);

    if (!this.diversity || !isValid) {
      return;
    }

    this.distributionBoardFacade.updateThirdHarmonicL2(thirdHarmonicL2!);
  }

  onThirdHarmonicL3Editing(model: NgModel, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseC?.thirdHarmonic;

    if (!options) {
      return;
    }

    const isValid = this.isValid(model.value, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardDiversityComponent.validationGroup,
      model.name
    );
  }
  onThirdHarmonicL3EditComplete(thirdHarmonicL3: number | null, diversityOptions: DiversityOptions): void {
    const options = diversityOptions?.diversityBreakdownByPhase?.singlePhaseC?.thirdHarmonic;

    if (!options) {
      return;
    }

    const isValid = this.isValid(thirdHarmonicL3, options);

    if (!this.diversity || !isValid) {
      return;
    }

    this.distributionBoardFacade.updateThirdHarmonicL3(thirdHarmonicL3!);
  }
}
