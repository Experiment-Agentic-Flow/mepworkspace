import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs/internal/Observable';
import { isNumberValid, numberValidationError } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

@Component({
  selector: 'mep-db-noofways',
  standalone: true,
  imports: [CommonModule, FormsModule],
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

  getNoOfWaysError(propertyName: string, noOfWays: number, numberOptions: NumberOptions): string {
    if(!Number.isInteger(noOfWays)){
      return numberValidationError(propertyName, false, 'number', numberOptions);
    }
    else{
      return `Number of ways should be greater than or equal to ${numberOptions.minValue} and less than or equal to ${numberOptions.maxValue}`;
    }
  }
}
