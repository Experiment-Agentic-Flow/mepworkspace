import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { DxPieChartModule } from 'devextreme-angular';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

class WorkPackageData {
  status?: string;
  quantity?: number;
}

@Component({
  selector: 'fabui-mike-test-comp3',
  standalone: true,
  templateUrl: './mike-test-comp3.component.html',
  styleUrls: ['./mike-test-comp3.component.scss'],
  imports: [CommonModule, DxPieChartModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MikeTestComp3Component {
  // Feature Flag
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  /**
   * Corsa_Dev_TestPage3: Feature flag for test page 3 visibility
   */
  showTestPage = this.featureFlagsApi.getFlagStatus('Corsa_Dev_TestPage3');
  
  totalQty = 39;
  wpStatData: WorkPackageData[] = [
    {
      status: 'Not Started',
      quantity: 5,
    },
    {
      status: 'On Hold',
      quantity: 6,
    },
    {
      status: 'Delayed',
      quantity: 4,
    },
    {
      status: 'In Progress',
      quantity: 16,
    },
    {
      status: 'Completed',
      quantity: 8,
    },
  ];

  constructor() {}
}
