import { Component, ChangeDetectionStrategy } from '@angular/core';

import { DistributionboardDiversityComponent } from '../distributionboard-diversity/distributionboard-diversity.component';
import { DistributionboardDemandthresholdComponent } from '../distributionboard-demandthreshold/distributionboard-demandthreshold.component';
import { DistributionboardVoltagedropreserveComponent } from '../distributionboard-voltagedropreserve/distributionboard-voltagedropreserve.component';

@Component({
  selector: 'mep-distributionboard-loadingmethod',
  imports: [
    DistributionboardDiversityComponent,
    DistributionboardDemandthresholdComponent,
    DistributionboardVoltagedropreserveComponent,
  ],
  templateUrl: './distributionboard-loadingmethod.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./distributionboard-loadingmethod.component.scss'],
})
export class DistributionBoardLoadingMethodComponent {}
