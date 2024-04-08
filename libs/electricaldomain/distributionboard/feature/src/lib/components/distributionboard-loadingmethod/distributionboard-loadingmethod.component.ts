import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributionboardDiversityComponent } from '../distributionboard-diversity/distributionboard-diversity.component';
import { DistributionboardDemandthresholdComponent } from '../distributionboard-demandthreshold/distributionboard-demandthreshold.component';
import { DistributionboardVoltagedropreserveComponent } from '../distributionboard-voltagedropreserve/distributionboard-voltagedropreserve.component';

@Component({
  selector: 'mep-distributionboard-loadingmethod',
  standalone: true,
  imports: [CommonModule, DistributionboardDiversityComponent, DistributionboardDemandthresholdComponent, DistributionboardVoltagedropreserveComponent],
  templateUrl: './distributionboard-loadingmethod.component.html',
  styleUrls: ['./distributionboard-loadingmethod.component.scss'],
})
export class DistributionBoardLoadingMethodComponent {}
