import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { Observable } from 'rxjs';
import { TranslocoDirective, TranslocoService } from '@ngneat/transloco';

import { DistributionBoardFacade, Diversity, DiversityMode, DiversityOptions } from '@hcworkspace/electricaldomain/distributionboard/data-access';

import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { isNumberValid, numberValidationErrorShort, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-db-demandthreshold',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoDirective,
    FormsModule,
  ],
  templateUrl: './distributionboard-demandthreshold.component.html',
  styleUrls: ['./distributionboard-demandthreshold.component.scss'],
})
export class DistributionboardDemandthresholdComponent {
  static validationGroup: string = CommonConstants.DemandThreshold;

  readonly localDemandThresholdInputName: string = CommonConstants.localDemandThreshold;

  // diversity: Observable<Diversity | undefined>;
  diversityOptions: Observable<DiversityOptions | undefined>;

  localDemandThreshold: number | null = null;
  
  constructor(private distributionBoardFacade: DistributionBoardFacade) {
    // this.diversity = distributionBoardFacade.diversity$;

    distributionBoardFacade.diversity$.pipe(takeUntilDestroyed()).subscribe(diversity => {
      
      this.localDemandThreshold = diversity?.demandThreshold?.localDemandThreshold ?? null;
    });

    this.diversityOptions = distributionBoardFacade.diversityOptions$;
  }

  validateLocalDemandThresholdModel = validateNumberModel;

  checkIfLocalDemandThresholdValid(localDemandThreshold: number | null, numberOptions: NumberOptions) : boolean{
    return isNumberValid(localDemandThreshold, numberOptions, false);
  }

  onLocalDemandThresholdEditing(localDemandThreshold: number | null, numberOptions: NumberOptions): void {
 
    const isValid = this.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions);

    this.distributionBoardFacade.updateApplyEnable(isValid);
  }

  onLocalDemandThresholdEditComplete(localDemandThreshold: number | null, numberOptions: NumberOptions): void {
 
    const isValid = this.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions);

    if((localDemandThreshold !== null) && isValid) {
      this.distributionBoardFacade.updateLocalDemandThreshold(localDemandThreshold);
    }

    this.distributionBoardFacade.updateApplyEnable(isValid);
  }

  isDefinedLoadDiversity(diversity: Diversity): boolean{
    return diversity.diversityMode == DiversityMode.DefineLoad;
  }

  getLocalDemandThresholdError(propertyName: string, numberOptions: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOptions);
  }
}
