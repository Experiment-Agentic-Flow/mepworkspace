import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'fabui-mike-test-comp1',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mike-test-comp1.component.html',
  styleUrls: ['./mike-test-comp1.component.scss'],
})
export class MikeTestComp1Component {
  showTestPage = () => false;

  constructor(featureFlagsApi: FeatureFlagsApi) {
    // Corsa_Dev_TestPage1: Feature flag for test page 1 visibility
    this.showTestPage = featureFlagsApi.getFlagStatus('Corsa_Dev_TestPage1');
  }
}
