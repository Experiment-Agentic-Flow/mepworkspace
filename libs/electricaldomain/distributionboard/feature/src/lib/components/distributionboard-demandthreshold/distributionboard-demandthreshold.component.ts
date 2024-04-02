import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributionBoardFacade, Diversity, DiversityMode, DiversityOptions } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { Observable } from 'rxjs';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid, numberIntegerValidationError } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

@Component({
  selector: 'mep-db-demandthreshold',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './distributionboard-demandthreshold.component.html',
  styleUrls: ['./distributionboard-demandthreshold.component.scss'],
})
export class DistributionboardDemandthresholdComponent {

  diversity: Observable<Diversity | undefined>;
  diversityOptions: Observable<DiversityOptions | undefined>;
  
  constructor(private distributionBoardFacade: DistributionBoardFacade) {
    this.diversity = distributionBoardFacade.diversity$;
    this.diversityOptions = distributionBoardFacade.diversityOptions$;
  }

  checkIfLocalDemandThresholdValid(localDemandThreshold: number, numberOptions: NumberOptions) : boolean{
    return isNumberValid(localDemandThreshold, numberOptions, false);
  }

  onUpdateLocalDemandThreshold(localDemandThreshold: number, numberOptions: NumberOptions){
    let isValid = this.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions);

    if(isValid){
      this.distributionBoardFacade.updateLocalDemandThreshold(localDemandThreshold);
    }

    this.distributionBoardFacade.updateApplyEnable(isValid);
  }

  isDefinedLoadDiversity(diversity: Diversity): boolean{
    return diversity.diversityMode == DiversityMode.DefineLoad;
  }

  getLocalDemandThresholdError(propertyName: string, value: number, numberOptions: NumberOptions): string {
    return numberIntegerValidationError(propertyName, value, false, 'number', numberOptions);
  }
}
