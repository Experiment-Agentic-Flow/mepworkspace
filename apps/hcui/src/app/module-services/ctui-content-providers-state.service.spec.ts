import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';

import { CtuiContentProvidersStateService } from './ctui-content-providers-state.service';

describe('CtuiContentProvidersStateService', () => {
  const licenseFacade = <any>{
    featureFlagData$: of(),
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CtuiContentProvidersStateService, { provide: LicenseFacade, useFactory: () => licenseFacade }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CtuiContentProvidersStateService);
    expect(subject).toBeTruthy();
  });
});
