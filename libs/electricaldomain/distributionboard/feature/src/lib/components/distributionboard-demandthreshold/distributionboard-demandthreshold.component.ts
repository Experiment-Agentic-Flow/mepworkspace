import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { DistributionBoardFacade, Diversity, DiversityMode, DiversityOptions } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { isNumberValid, numberValidationError } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-db-demandthreshold',
  standalone: true,
  imports: [CommonModule, TranslocoDirective],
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
    return numberValidationError(propertyName, value, false, '', numberOptions, this.translocoService);
  }
}
