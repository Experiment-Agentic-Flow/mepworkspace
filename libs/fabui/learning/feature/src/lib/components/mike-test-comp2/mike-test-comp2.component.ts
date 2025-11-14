import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { DataAccessFacade } from '@hcworkspace/fabui/learning/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable } from 'rxjs';

@Component({
  selector: 'fabui-mike-test-comp2',
  standalone: true,
  templateUrl: './mike-test-comp2.component.html',
  styleUrls: ['./mike-test-comp2.component.scss'],
  imports: [CommonModule],
})
export class MikeTestComp2Component {
  // Feature Flag
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  /**
   * Corsa_Dev_TestPage2: Feature flag for test page 2 visibility
   */
  showTestPage = this.featureFlagsApi.getFlagStatus('Corsa_Dev_TestPage2');
  
  stringArray$: Observable<string[]>;

  constructor(private dataAccessFacade: DataAccessFacade) {
    dataAccessFacade.getSampleStrings();
    this.stringArray$ = dataAccessFacade.sampleStrings$;
  }
}
