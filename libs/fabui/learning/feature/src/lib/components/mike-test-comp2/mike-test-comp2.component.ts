import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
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
  showTestPage = () => false;
  stringArray$: Observable<string[]>;

  constructor(dataAccessFacade: DataAccessFacade, featureFlagsApi: FeatureFlagsApi) {
    // Corsa_Dev_TestPage2: Feature flag for test page 2 visibility
    this.showTestPage = featureFlagsApi.getFlagStatus('Corsa_Dev_TestPage2');

    dataAccessFacade.getSampleStrings();
    this.stringArray$ = dataAccessFacade.sampleStrings$;
  }
}
