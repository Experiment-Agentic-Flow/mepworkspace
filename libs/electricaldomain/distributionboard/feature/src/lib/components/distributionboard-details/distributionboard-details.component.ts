import { Component, ChangeDetectionStrategy } from '@angular/core';

import { DistributionboardNoofwaysComponent } from '../distributionboard-noofways/distributionboard-noofways.component';
import { DistributionboardCircuitlistComponent } from '../distributionboard-circuitlist/distributionboard-circuitlist.component';
import { DistributionboardConnectionTypeComponent } from '../distributionboard-connection-type/distributionboard-connection-type.component';

@Component({
  selector: 'mep-distributionboard-details',
  imports: [
    DistributionboardNoofwaysComponent,
    DistributionboardCircuitlistComponent,
    DistributionboardConnectionTypeComponent,
  ],
  templateUrl: './distributionboard-details.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./distributionboard-details.component.scss'],
})
export class DistributionBoardDetailsComponent {}
