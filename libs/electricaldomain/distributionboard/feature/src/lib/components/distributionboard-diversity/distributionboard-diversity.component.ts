import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Diversity, DiversityMode, DiversityOptions } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { MatChipsModule } from '@angular/material/chips';
import { MatGridListModule } from '@angular/material/grid-list';
import { Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { MatTableModule } from '@angular/material/table'
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { Subscription } from 'rxjs/internal/Subscription';

@Component({
  selector: 'mep-db-diversity',
  standalone: true,
  imports: [CommonModule, FormsModule, MatChipsModule, MatGridListModule, MatTableModule],
  templateUrl: './distributionboard-diversity.component.html',
  styleUrls: ['./distributionboard-diversity.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DistributionboardDiversityComponent implements OnInit, OnDestroy {

  diversity: Diversity | undefined;
  diversityOptions: DiversityOptions | undefined;
  phase: Phase | undefined;
  lockManualDiversity: boolean | undefined;
  subscriptions: Subscription[] = []
  
  constructor(private distributionBoardFacade: DistributionBoardFacade) {
    this.initialize();
  }

  ngOnInit(): void { }

  initialize(): void {
    var subscription1$ = this.distributionBoardFacade.distributionBoard$.pipe().subscribe(db => {
      if (db !== null && db !== undefined) {
        this.diversity = db.diversity;
        this.phase = db.phase;
        this.lockManualDiversity = db.diversity?.lockManualDiversity;
      }
    });

    this.subscriptions.push(subscription1$);

    var subscription2$ = this.distributionBoardFacade.diversityOptions$.pipe().subscribe(diversityOpts => {
      if (diversityOpts !== null && diversityOpts !== undefined) {
        this.diversityOptions = diversityOpts;
      }
    });

    this.subscriptions.push(subscription2$);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe())
  }


  updateDiversityMode(diversityMode: DiversityMode): void {
    this.distributionBoardFacade.updateDiversityMode(diversityMode);
  }

  checkIfManualDiversityValid(manualDiversity: number, diversityOptions: DiversityOptions): boolean {
    if (manualDiversity == null) {
      return false;
    }
    return isNumberValid(manualDiversity, diversityOptions.boardDiversities![Phase[1]].manualDiversity!);
  }

  get manualDiversityL1(): number {
    var manualDiversityValue = this.diversity!.boardDiversities![Phase[1]].manualDiversity;
    return manualDiversityValue!;
  }
  set manualDiversityL1(value: number) {
    this.setManualDiversity(Phase.SingleA, value);
  }

  get manualDiversityL2(): number {
    var manualDiversityValue = this.diversity!.boardDiversities![Phase[2]].manualDiversity;
    return manualDiversityValue!;
  }
  set manualDiversityL2(value: number) {
    this.setManualDiversity(Phase.SingleB, value);
  }

  get manualDiversityL3(): number {
    var manualDiversity = this.diversity!.boardDiversities![Phase[3]].manualDiversity;
    return manualDiversity!;
  }
  set manualDiversityL3(value: number) {
    this.setManualDiversity(Phase.SingleC, value);
  }

  setManualDiversity(phase: Phase, diversityValue: number): void {
    if (this.diversity?.lockManualDiversity && this.checkIfManualDiversityValid(diversityValue, this.diversityOptions!)) {
      var phases = Object.keys(Phase).filter(key => isNaN(Number(key)));
      phases.forEach((element) => {
        if (element in this.diversity!.boardDiversities!) {
          this.diversity!.boardDiversities![element].manualDiversity = diversityValue;
        }
      });
    }
    else {
      this.diversity!.boardDiversities![Phase[phase]].manualDiversity = diversityValue;
    }
  }

  onlockManualDiversity(lockManualDiversity: boolean) {
    this.diversity!.lockManualDiversity = lockManualDiversity;
    if (this.checkIfManualDiversityValid(this.manualDiversityL1, this.diversityOptions!)) {
      this.setManualDiversity(Phase.SingleA, this.manualDiversityL1);
      this.distributionBoardFacade.updateManualDiversity(this.diversity!);
    }
  }

  checkApplyBtnStatus(manualDiversity: number, diversityOptions: DiversityOptions): void {
    this.distributionBoardFacade.updateApplyEnable(this.checkIfManualDiversityValid(manualDiversity, diversityOptions!));
  }

  getManualDiversityError(propertyName: string, phase: number, diversityOptions: DiversityOptions): string {
    var manualDiversityNumberOptions = diversityOptions.boardDiversities![Phase[phase]].manualDiversity!
    return `${propertyName} should be greater than or equal to ${manualDiversityNumberOptions.minValue} and less than or equal to ${manualDiversityNumberOptions.maxValue}`;
  }

  onUpdateManualDiversityValue(diversityValue: number, diversity: Diversity): void {
    var isValidManualDiversity = this.checkIfManualDiversityValid(diversityValue, this.diversityOptions!)
    if (isValidManualDiversity) {
      this.distributionBoardFacade.updateManualDiversity(diversity!);
    }
    this.distributionBoardFacade.updateApplyEnable(isValidManualDiversity);
  }

  isDisableManualDiversity(): boolean {
    if (this.phase! === Phase.Three) {
      return this.diversity?.lockManualDiversity!;
    }
    else {
      return false;
    }
  }
}
