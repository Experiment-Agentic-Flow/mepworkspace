import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributionboardDiversityComponent } from '../distributionboard-diversity/distributionboard-diversity.component';

@Component({
  selector: 'mep-distributionboard-loadingmethod',
  standalone: true,
  imports: [CommonModule, DistributionboardDiversityComponent],
  templateUrl: './distributionboard-loadingmethod.component.html',
  styleUrls: ['./distributionboard-loadingmethod.component.scss'],
})
export class DistributionBoardLoadingMethodComponent {}
