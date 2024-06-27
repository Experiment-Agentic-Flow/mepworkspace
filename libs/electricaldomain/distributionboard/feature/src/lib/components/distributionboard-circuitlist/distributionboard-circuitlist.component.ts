import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Circuit} from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Observable } from 'rxjs';
import { CorePhase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { phaseToString } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

@Component({
  selector: 'mep-db-circuitlist',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './distributionboard-circuitlist.component.html',
  styleUrls: ['./distributionboard-circuitlist.component.scss'],
})
export class DistributionboardCircuitlistComponent {

  circuits: Observable<Circuit[] | undefined>;
  constructor(private distributionBoardFacade: DistributionBoardFacade) {
    this.circuits = distributionBoardFacade.circuits$; 
  }
  // convertPhaseToString(phase: CorePhase): string {
  //   return phaseToString(phase);
  // }
  
}


  
