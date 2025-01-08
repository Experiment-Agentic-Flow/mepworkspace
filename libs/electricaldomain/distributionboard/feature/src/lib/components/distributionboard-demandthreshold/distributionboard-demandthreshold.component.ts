import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { DistributionBoardFacade, Diversity, DiversityMode, DiversityOptions } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { isNumberValid, numberValidationError, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';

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

  checkIfLocalDemandThresholdValid(localDemandThreshold: number, numberOptions: NumberOptions) : boolean{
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

  validating(localDemandThreshold: number | null, numberOptions: NumberOptions, localDemandThresholdModel: NgModel): boolean {
 
    const isValid = (localDemandThreshold !== null) && this.checkIfLocalDemandThresholdValid(localDemandThreshold, numberOptions);

    if(!isValid) {
      this.setErrors(localDemandThreshold, localDemandThresholdModel);
    }

    return true;
  }

  private setErrors(localDemandThreshold: number | null, localDemandThresholdModel: NgModel): void {

    const updatedErrors: ValidationErrors = { ...(localDemandThresholdModel.control.errors || {}) };
    
    // Mark the input control as not valid:
    updatedErrors['notValid'] = true;

    // Check that a number has been entered:
    if (localDemandThreshold === null) {
      updatedErrors['required'] = true;
    }
    // Check that the number is an integer:
    else if (!Number.isInteger(localDemandThreshold)) {
      updatedErrors['notInteger'] = true;
    }

    localDemandThresholdModel.control.setErrors(updatedErrors);
  }

  isDefinedLoadDiversity(diversity: Diversity): boolean{
    return diversity.diversityMode == DiversityMode.DefineLoad;
  }

  getLocalDemandThresholdError(propertyName: string, numberOptions: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOptions);
  }
}
