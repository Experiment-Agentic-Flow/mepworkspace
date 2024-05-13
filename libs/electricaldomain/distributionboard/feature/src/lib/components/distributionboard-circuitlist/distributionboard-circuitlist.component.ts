import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Circuit} from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Observable } from 'rxjs';
import { phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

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
  phaseToString(phasestring: phase): string {
    switch (phasestring) {
      case phase.L1:
          return "L1";
      case phase.L2:
          return "L2";
      case phase.L3:
          return "L3";
      case phase.L123:
          return "L123";
      default:
          return "L123";
    }
  }
}

  
