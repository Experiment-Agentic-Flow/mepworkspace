import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributionBoardPhaseComponent } from '../distributionboard-phase/distributionboard-phase.component';

@Component({
  selector: 'mep-distributionboard-details',
  standalone: true,
  imports: [CommonModule, DistributionBoardPhaseComponent],
  templateUrl: './distributionboard-details.component.html',
  styleUrls: ['./distributionboard-details.component.scss'],
})
export class DistributionBoardDetailsComponent { }
