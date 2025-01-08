import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { TranslocoDirective } from '@ngneat/transloco';
import { isNumberValid, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Observable } from 'rxjs/internal/Observable';

@Component({
  selector: 'mep-db-noofways',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './distributionboard-noofways.component.html',
  styleUrls: ['./distributionboard-noofways.component.scss'],
})
export class DistributionboardNoofwaysComponent {

  noOfWays: Observable<number | undefined>;
  noOfWaysOptions: Observable<NumberOptions | undefined>;

  constructor(private distributionBoardFacade: DistributionBoardFacade) {
    this.noOfWays = distributionBoardFacade.noOfWays$;
    this.noOfWaysOptions = distributionBoardFacade.noOfWaysOptions$;
  }

  getNoOfWaysError(propertyName: string, numberOptions: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOptions);
  }

  isNoOfWaysValid(noOfWays: number | null, numberOfWaysOptions: NumberOptions): boolean {

    if (noOfWays === null) { return false }

    return isNumberValid(noOfWays, numberOfWaysOptions, false);
  }

  onNoOfWaysEditing(noOfWays: number | null, numberOfWaysOptions: NumberOptions): void {

    const isValidNoOfWays = this.isNoOfWaysValid(noOfWays, numberOfWaysOptions);

    this.distributionBoardFacade.updateApplyEnable(isValidNoOfWays);
  }

  onNoOfWaysEditComplete(noOfWays: number | null, numberOfWaysOptions: NumberOptions): void {

    const isValidNoOfWays = this.isNoOfWaysValid(noOfWays, numberOfWaysOptions);

    if (noOfWays && isValidNoOfWays) {
      this.distributionBoardFacade.updateNoOfWays(noOfWays);
    }
  
    this.distributionBoardFacade.updateApplyEnable(isValidNoOfWays);
  }

  validating(noOfWays: number | null, numberOfWaysOptions: NumberOptions, noOfWaysInput: NgModel): boolean {

    const isValidNoOfWays = this.isNoOfWaysValid(noOfWays, numberOfWaysOptions);

    if(!isValidNoOfWays){
      this.setErrors(noOfWays, noOfWaysInput);
    }

    return true;
  }

  private setErrors(noOfWays: number | null, noOfWaysInput: NgModel): void {

    const updatedErrors: ValidationErrors = { ...(noOfWaysInput.control.errors || {}) };
    
    // Mark the input control as not valid:
    updatedErrors['notValid'] = true;

    // Check that a number has been entered:
    if (noOfWays === null) {
      updatedErrors['required'] = true;
    }
    // Check that the number is an integer:
    else if (!Number.isInteger(noOfWays)) {
      updatedErrors['notInteger'] = true;
    }

    noOfWaysInput.control.setErrors(updatedErrors);
  }
}
