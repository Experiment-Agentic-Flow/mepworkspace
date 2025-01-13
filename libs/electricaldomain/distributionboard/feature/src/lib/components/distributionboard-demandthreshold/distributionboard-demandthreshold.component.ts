import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { Observable } from 'rxjs';
import { TranslocoDirective, TranslocoService } from '@ngneat/transloco';

import { DistributionBoardFacade, Diversity, DiversityMode, DiversityOptions } from '@hcworkspace/electricaldomain/distributionboard/data-access';

import { isNumberValid, numberValidationErrorShort, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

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

  diversity: Observable<Diversity | undefined>;
  diversityOptions: Observable<DiversityOptions | undefined>;
  
  constructor(private distributionBoardFacade: DistributionBoardFacade, private translocoService: TranslocoService) {
    this.diversity = distributionBoardFacade.diversity$;
    this.diversityOptions = distributionBoardFacade.diversityOptions$;
  }

  validateLocalDemandThresholdModel = validateNumberModel;

  checkIfLocalDemandThresholdValid(localDemandThreshold: number | null, numberOptions: NumberOptions) : boolean{
    return isNumberValid(localDemandThreshold, numberOptions, false);
  }

  onLocalDemandThresholdEditing(localDemandThreshold: number | null, numberOptions: NumberOptions): void {
 
    const isValid = (localDemandThreshold !== null) && this.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions);

    this.distributionBoardFacade.updateApplyEnable(isValid);
  }

  onLocalDemandThresholdEditComplete(localDemandThreshold: number | null, numberOptions: NumberOptions): void {
 
    const isValid = (localDemandThreshold !== null) && this.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions);

    if(isValid) {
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
