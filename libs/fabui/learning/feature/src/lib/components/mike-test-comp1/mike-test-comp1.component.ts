import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'fabui-mike-test-comp1',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mike-test-comp1.component.html',
  styleUrls: ['./mike-test-comp1.component.scss'],
})
export class MikeTestComp1Component {
  // Feature Flag
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  /**
   * Corsa_Dev_TestPage1: Feature flag for test page 1 visibility
   */
  showTestPage = this.featureFlagsApi.getFlagStatus('Corsa_Dev_TestPage1');
}
