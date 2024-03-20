import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Diversity, DiversityMode, DiversityOptions } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { MatChipsModule } from '@angular/material/chips';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatTableModule } from '@angular/material/table'
import { decimalPlaceFormatter, isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { Observable } from 'rxjs';
import { Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-db-diversity',
  standalone: true,
  imports: [CommonModule, FormsModule, MatChipsModule, MatGridListModule, MatTableModule],
  templateUrl: './distributionboard-diversity.component.html',
  styleUrls: ['./distributionboard-diversity.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DistributionboardDiversityComponent {

  diversity: Observable<Diversity | undefined>;
  diversityOptions: Observable<DiversityOptions | undefined>;

  constructor(private distributionBoardFacade: DistributionBoardFacade) {
    this.diversity = distributionBoardFacade.diversity$;
    this.diversityOptions = distributionBoardFacade.diversityOptions$;
  }

  getManualDiversityError(propertyName: string, phase: number, diversityOptions: DiversityOptions): string {
    var manualDiversityNumberOptions = diversityOptions.boardDiversities![Phase[1]].manualDiversity!
    return `${propertyName} should be greater than or equal to ${manualDiversityNumberOptions.minValue} and less than or equal to ${manualDiversityNumberOptions.maxValue}`;
  }

  onUpdateManualDiversityL1(event: Event, diversity: Diversity, diversityOptions: DiversityOptions): void {
    var manualDiversity = (event.target as HTMLInputElement).valueAsNumber;
    var isValidManualDiversity = this.checkIfManualDiversityL1Valid(manualDiversity, diversityOptions!)

    if (isValidManualDiversity) {
      if (diversity.lockManualDiversity && this.availableAllManualDiversity(diversityOptions)) {
        this.setManualDiversity(manualDiversity, diversity);
      }
      else {
        this.distributionBoardFacade.updateManualDiversityL1(manualDiversity);
      }
    }
    this.distributionBoardFacade.updateApplyEnable(isValidManualDiversity);
  }

  onUpdateManualDiversityL2(event: Event, diversityOptions: DiversityOptions): void {
    var manualDiversity = (event.target as HTMLInputElement).valueAsNumber;
    var isValidManualDiversity = this.checkIfManualDiversityL2Valid(manualDiversity, diversityOptions!)

    if (isValidManualDiversity) {
      this.distributionBoardFacade.updateManualDiversityL2(manualDiversity);
    }
    this.distributionBoardFacade.updateApplyEnable(isValidManualDiversity);
  }

  onUpdateManualDiversityL3(event: Event, diversityOptions: DiversityOptions): void {
    var manualDiversity = (event.target as HTMLInputElement).valueAsNumber;
    var isValidManualDiversity = this.checkIfManualDiversityL3Valid(manualDiversity, diversityOptions!)

    if (isValidManualDiversity) {
      this.distributionBoardFacade.updateManualDiversityL3(manualDiversity);
    }
    this.distributionBoardFacade.updateApplyEnable(isValidManualDiversity);
  }

  updateDiversityMode(diversityMode: DiversityMode): void {
    this.distributionBoardFacade.updateDiversityMode(diversityMode);
  }

  checkIfManualDiversityL1Valid(manualDiversity: number, diversityOptions: DiversityOptions): boolean {
    if (manualDiversity == null) {
      return false;
    }
    return isNumberValid(manualDiversity, diversityOptions.boardDiversities![Phase[1]].manualDiversity!);
  }

  checkIfManualDiversityL2Valid(manualDiversity: number, diversityOptions: DiversityOptions): boolean {
    if (manualDiversity == null) {
      return false;
    }
    return isNumberValid(manualDiversity, diversityOptions.boardDiversities![Phase[2]].manualDiversity!);
  }

  checkIfManualDiversityL3Valid(manualDiversity: number, diversityOptions: DiversityOptions): boolean {
    if (manualDiversity == null) {
      return false;
    }
    return isNumberValid(manualDiversity, diversityOptions.boardDiversities![Phase[3]].manualDiversity!);
  }

  showL1(diversity: Diversity, diversityOptions: DiversityOptions): boolean {
    if (diversity.diversityMode === DiversityMode.Manual && diversityOptions.boardDiversities![Phase[1]].manualDiversity!.available) {
      return true;
    }
    return false;
  }

  showL2(diversity: Diversity, diversityOptions: DiversityOptions): boolean {
    if (diversity.diversityMode === DiversityMode.Manual && diversityOptions.boardDiversities![Phase[2]].manualDiversity!.available) {
      return true;
    }
    return false;
  }

  showL3(diversity: Diversity, diversityOptions: DiversityOptions): boolean {
    if (diversity.diversityMode === DiversityMode.Manual && diversityOptions.boardDiversities![Phase[3]].manualDiversity!.available) {
      return true;
    }
    return false;
  }

  setManualDiversity(diversityValue: number, diversity: Diversity): void {
    var phases = Object.keys(Phase).filter(key => isNaN(Number(key)));
    phases.forEach((element) => {
      if (element in diversity!.boardDiversities!) {
        diversity!.boardDiversities![element].manualDiversity = diversityValue;
      }
    });
    this.distributionBoardFacade.updateManualDiversity(diversity);
  }

  uiManualDiversity(diversity: Diversity, diversityOptions: DiversityOptions, value: number): number {
    var manualDiversity = diversity.boardDiversities![Phase[value]].manualDiversity!;
    var uiLimitManualDiversity = decimalPlaceFormatter(manualDiversity, diversityOptions.boardDiversities![Phase[value]].manualDiversity?.decimalPlaces!);
    return uiLimitManualDiversity;
  }

  disableL2andL3(diversity: Diversity, diversityOptions: DiversityOptions): boolean {
    return this.availableAllManualDiversity(diversityOptions) && diversity.lockManualDiversity!;
  }

  onlockManualDiversity(lockManualDiversity: boolean, diversity: Diversity, diversityOptions: DiversityOptions) {
    if (this.checkIfManualDiversityL1Valid(diversity.boardDiversities![Phase[1]].manualDiversity!, diversityOptions!)) {
      this.distributionBoardFacade.updateLockManualDiversity(lockManualDiversity);
      if (lockManualDiversity) {
        this.setManualDiversity(diversity.boardDiversities![Phase[1]].manualDiversity!, diversity);
      }
    }
  }

  availableAllManualDiversity(diversityOptions: DiversityOptions): boolean {
    return diversityOptions.boardDiversities![Phase[1]].manualDiversity?.available! &&
      diversityOptions.boardDiversities![Phase[2]].manualDiversity?.available! &&
      diversityOptions.boardDiversities![Phase[3]].manualDiversity?.available!;
  }

  isManualDiversity(diversity: Diversity): boolean{
    if(diversity.diversityMode == DiversityMode.Manual){
      return true;
    }else{
      return false;
    }
  }
}
