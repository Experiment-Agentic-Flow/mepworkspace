import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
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
  noOfWaysOption: Observable<NumberOptions | undefined>;

  constructor(private distributionBoardFacade: DistributionBoardFacade) {
      this.noOfWays = distributionBoardFacade.noOfWays$!;
      this.noOfWaysOption = distributionBoardFacade.noOfWaysOptions$;      
  }

  checkIfNoOfWaysValid(noofways: number, numberOfWaysOptions: NumberOptions): boolean {
    return isNumberValid(noofways, numberOfWaysOptions, false);
  }

  onUpdateNoOfWays(noOfWays : number, numberOfWaysOptions: NumberOptions): void {
    if(this.checkIfNoOfWaysValid(noOfWays, numberOfWaysOptions)){
      this.distributionBoardFacade.updateNoOfWays(noOfWays);
    }
  }

  checkApplyBtnStatus(noOfWays : number, numberOfWaysOptions: NumberOptions) : void { 
      this.distributionBoardFacade.updateApplyEnable(this.checkIfNoOfWaysValid(noOfWays, numberOfWaysOptions));
  }

  getNoOfWaysError(propertyName: string, numberOptions: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOptions);
  }
}
