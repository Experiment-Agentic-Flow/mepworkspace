import { CommonModule } from '@angular/common';
import { Component, Signal } from '@angular/core';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { Observable } from 'rxjs/internal/Observable';
import { TranslocoDirective } from '@ngneat/transloco';

import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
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
  static validationGroup: string = CommonConstants.NoOfWays;

  readonly noOfWaysInputName: string = CommonConstants.noOfWays;

  isInputEnabledSignal: Signal<Boolean>;

  noOfWays$: Observable<number | undefined>;
  noOfWaysOptions$: Observable<NumberOptions | undefined>;

  constructor(private distributionBoardFacade: DistributionBoardFacade) {

    this.isInputEnabledSignal = distributionBoardFacade.isInputEnabledSignal;

    this.noOfWays$ = distributionBoardFacade.noOfWays$;
    this.noOfWaysOptions$ = distributionBoardFacade.noOfWaysOptions$;
        
    this.distributionBoardFacade.updateDetailsValidationErrors(
      true,
      DistributionboardNoofwaysComponent.validationGroup,
      this.noOfWaysInputName
    );
  }

  validateNoOfWaysModel = validateNumberModel;

  getNoOfWaysError(propertyName: string, numberOptions: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOptions);
  }

  isNoOfWaysValid(noOfWays: number | null, numberOfWaysOptions: NumberOptions): boolean {

    return isNumberValid(noOfWays, numberOfWaysOptions, false);
  }

  onNoOfWaysEditing(model: NgModel, numberOfWaysOptions: NumberOptions): void {

    const isValid = this.isNoOfWaysValid(model.value, numberOfWaysOptions);

    this.distributionBoardFacade.updateDetailsValidationErrors(
      isValid,
      DistributionboardNoofwaysComponent.validationGroup,
      model.name
    );
  }

  onNoOfWaysEditComplete(noOfWays: number | null, numberOfWaysOptions: NumberOptions): void {

    const isValid = this.isNoOfWaysValid(noOfWays, numberOfWaysOptions);

    if(!isValid) { return; }

    this.distributionBoardFacade.updateNoOfWays(noOfWays!);
  }
}
