import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { Observable } from 'rxjs/internal/Observable';
import { TranslocoDirective } from '@ngneat/transloco';

import { isNumberValid, numberValidationErrorShort, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';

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

  validateNoOfWaysModel = validateNumberModel;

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
}
