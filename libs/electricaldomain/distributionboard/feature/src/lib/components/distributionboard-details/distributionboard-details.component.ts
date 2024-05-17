import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributionBoardPhaseComponent } from '../distributionboard-phase/distributionboard-phase.component';
import { DistributionboardNoofwaysComponent } from '../distributionboard-noofways/distributionboard-noofways.component';
import { DistributionboardCircuitlistComponent } from '../distributionboard-circuitlist/distributionboard-circuitlist.component';


@Component({
  selector: 'mep-distributionboard-details',
  standalone: true,
  imports: [CommonModule, DistributionBoardPhaseComponent, DistributionboardNoofwaysComponent, DistributionboardCircuitlistComponent],
  templateUrl: './distributionboard-details.component.html',
  styleUrls: ['./distributionboard-details.component.scss'],
})
export class DistributionBoardDetailsComponent { }
