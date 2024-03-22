import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Diversity, DiversityMode, DiversityOptions } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { MatChipsModule } from '@angular/material/chips';
import { decimalPlaceFormatter, isNumberValid, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { Observable } from 'rxjs';
import { NumberOptions, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-db-diversity',
  standalone: true,
  imports: [CommonModule, FormsModule, MatChipsModule],
  templateUrl: './distributionboard-diversity.component.html',
  styleUrls: ['./distributionboard-diversity.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DistributionboardDiversityComponent {
  diversity: Observable<Diversity | undefined>;
  diversityOptions: Observable<DiversityOptions | undefined>;
  Phase = Phase;
  manualdiversityL1: number | undefined;
  manualdiversityL2: number | undefined;
  manualdiversityL3: number | undefined;

  constructor(private distributionBoardFacade: DistributionBoardFacade) {
    this.diversity = distributionBoardFacade.diversity$;
    this.diversityOptions = distributionBoardFacade.diversityOptions$;
  }

  getManualDiversityError(propertyName: string, numberOptions: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOptions);
  }

  onUpdateManualDiversityL1(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    this.manualdiversityL1 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the manualdiversityL1 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiManualDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiManualDiversity(this.manualdiversityL1,
      diversityOptions.boardDiversities![Phase[1]].manualDiversity!.decimalPlaces);

    var isValidManualDiversity = this.checkIfValid(this.manualdiversityL1!, diversityOptions!.boardDiversities![Phase[1]].manualDiversity!);

    if (isValidManualDiversity && diversity.lockManualDiversity && this.availableAllManualDiversity(diversityOptions)) {
      this.setManualDiversity(this.manualdiversityL1);
    } else if (isValidManualDiversity) {
      this.distributionBoardFacade.updateManualDiversityL1(this.manualdiversityL1);
    }

    this.distributionBoardFacade.updateApplyEnable(isValidManualDiversity);
  }

  onUpdateManualDiversityL2(event: Event, diversityOptions: DiversityOptions): void {
    this.manualdiversityL2 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the manualdiversityL2 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiManualDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiManualDiversity(this.manualdiversityL2,
      diversityOptions.boardDiversities![Phase[2]].manualDiversity!.decimalPlaces);

    var isValidManualDiversity = this.checkIfValid(this.manualdiversityL2, diversityOptions!.boardDiversities![Phase[2]].manualDiversity!);

    if (isValidManualDiversity) {
      this.distributionBoardFacade.updateManualDiversityL2(this.manualdiversityL2);
    }
    this.distributionBoardFacade.updateApplyEnable(isValidManualDiversity);
  }

  onUpdateManualDiversityL3(event: Event, diversityOptions: DiversityOptions): void {
    this.manualdiversityL3 = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the manualdiversityL3 HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiManualDiversity" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiManualDiversity(this.manualdiversityL3, 
      diversityOptions.boardDiversities![Phase[3]].manualDiversity!.decimalPlaces);

    var isValidManualDiversity = this.checkIfValid(this.manualdiversityL3, diversityOptions!.boardDiversities![Phase[3]].manualDiversity!);

    if (isValidManualDiversity) {
      this.distributionBoardFacade.updateManualDiversityL3(this.manualdiversityL3);
    }
    this.distributionBoardFacade.updateApplyEnable(isValidManualDiversity);
  }

  updateDiversityMode(diversityMode: DiversityMode): void {
    this.distributionBoardFacade.updateDiversityMode(diversityMode);
  }

  checkIfValid(value: number, numberOptions: NumberOptions): boolean {
    return isNumberValid(value, numberOptions);
  }

  showL1L2L3(diversityMode: DiversityMode, phase: string, diversityOptions: DiversityOptions){
    if (diversityMode === DiversityMode.Manual && diversityOptions.boardDiversities![phase].manualDiversity!.available) {
      return true;
    }
    return false;
  }

  setManualDiversity(diversityValue: number): void {
    this.distributionBoardFacade.updateManualDiversity(diversityValue);
  }

  uiManualDiversity(value: number, decimalPlaces: number): number {
    var uiLimitManualDiversity = decimalPlaceFormatter(value, decimalPlaces!);
    return uiLimitManualDiversity;
  }

  disableL2andL3(diversity: Diversity, diversityOptions: DiversityOptions): boolean {
    return this.availableAllManualDiversity(diversityOptions) && diversity.lockManualDiversity!;
  }

  onlockManualDiversity(lockManualDiversity: boolean, diversity: Diversity, diversityOptions: DiversityOptions) {
    this.distributionBoardFacade.updateLockManualDiversity(lockManualDiversity);

    if (lockManualDiversity && this.checkIfValid(this.manualdiversityL1!, diversityOptions.boardDiversities![Phase[1]].manualDiversity!)) {
      this.setManualDiversity(diversity.boardDiversities![Phase[1]].manualDiversity!);
      this.distributionBoardFacade.updateApplyEnable(true);
    }
  }

  availableAllManualDiversity(diversityOptions: DiversityOptions): boolean {
    return (
      diversityOptions.boardDiversities![Phase[1]].manualDiversity?.available! &&
      diversityOptions.boardDiversities![Phase[2]].manualDiversity?.available! &&
      diversityOptions.boardDiversities![Phase[3]].manualDiversity?.available!
    );
  }

  isManualDiversity(diversity: Diversity): boolean {
    if (diversity.diversityMode === DiversityMode.Manual) {
      return true;
    } else {
      return false;
    }
  }
}
