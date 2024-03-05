import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs/internal/Observable';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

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
  isValidNoOfWays: boolean;

  constructor(private distributionBoardFacade: DistributionBoardFacade) {
      this.isValidNoOfWays = true;
      this.noOfWays = distributionBoardFacade.noOfWays$!;
      this.noOfWaysOption = distributionBoardFacade.noOfWaysOptions$;
  }

  checkIfNoOfWaysValid(noofways: number, opts: NumberOptions): boolean {
    this.isValidNoOfWays = noofways !== null && isNumberValid(noofways, opts);
    return this.isValidNoOfWays;
  }

  onUpdateNoOfWays(ways : number): void {
    if(this.isValidNoOfWays){
      this.distributionBoardFacade.updateNoOfWays(ways);
    }
  }

  checkApplyBtnStatus() : void {
    this.distributionBoardFacade.updateApplyEnable(this.isValidNoOfWays);
  }
}
