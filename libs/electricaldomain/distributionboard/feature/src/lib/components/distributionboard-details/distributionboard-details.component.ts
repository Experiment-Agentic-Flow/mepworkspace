import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributionBoardPhaseComponent } from '../distributionboard-phase/distributionboard-phase.component';
import { DistributionboardNoofwaysComponent } from '../distributionboard-noofways/distributionboard-noofways.component';

@Component({
  selector: 'mep-distributionboard-details',
  standalone: true,
  imports: [CommonModule, DistributionBoardPhaseComponent, DistributionboardNoofwaysComponent],
  templateUrl: './distributionboard-details.component.html',
  styleUrls: ['./distributionboard-details.component.scss'],
})
export class DistributionBoardDetailsComponent { }
