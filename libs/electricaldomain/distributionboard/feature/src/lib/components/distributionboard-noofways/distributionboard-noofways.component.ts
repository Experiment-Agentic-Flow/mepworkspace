import { CommonModule } from '@angular/common';
import { Component, Signal } from '@angular/core';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { Observable } from 'rxjs/internal/Observable';
import { TranslocoDirective } from '@jsverse/transloco';

import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { isNumberValid, numberValidationErrorShort, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Circuit } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { DeviceCombinationEntityByLocationId } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

@Component({
    selector: 'mep-db-noofways',
    imports: [CommonModule, FormsModule, TranslocoDirective],
    templateUrl: './distributionboard-noofways.component.html',
    styleUrls: ['./distributionboard-noofways.component.scss']
})
export class DistributionboardNoofwaysComponent {
  static validationGroup: string = CommonConstants.NoOfWays;

  readonly noOfWaysInputName: string = CommonConstants.noOfWays;

  isInputEnabledSignal: Signal<boolean>;

  noOfWays$: Observable<number | undefined>;
  noOfWaysOptions$: Observable<NumberOptions | undefined>;
  circuits$: Observable<Circuit[] | undefined>;
  deviceByLocationId$: Observable<DeviceCombinationEntityByLocationId | undefined>;
  
  constructor(private distributionBoardFacade: DistributionBoardFacade, protectivedeviceFacade: ProtectivedeviceFacade, private applyService: ApplyStateService) {

    this.isInputEnabledSignal = distributionBoardFacade.isInputEnabledSignal;

    this.noOfWays$ = distributionBoardFacade.noOfWays$;
    this.noOfWaysOptions$ = distributionBoardFacade.noOfWaysOptions$;

    this.circuits$ = distributionBoardFacade.circuits$;
    this.deviceByLocationId$ = protectivedeviceFacade.getBulkCombinationOptionsResponse$;
        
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
      
    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.distributionBoardFacade.updateNoOfWays(noOfWays!);
  }
}
