import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Circuit} from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Observable } from 'rxjs';
import { SpecificPhase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-db-circuitlist',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './distributionboard-circuitlist.component.html',
  styleUrls: ['./distributionboard-circuitlist.component.scss'],
})
export class DistributionboardCircuitlistComponent {
  SpecificPhase = SpecificPhase;

  circuits: Observable<Circuit[] | undefined>;
  constructor(distributionBoardFacade: DistributionBoardFacade) {
    this.circuits = distributionBoardFacade.circuits$; 
  }
  
}


  
