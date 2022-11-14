import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { of } from 'rxjs';
import { TopazDataAccessStateService } from './topaz-data-access-state.service';

describe('TopazDataAccessStateService', () => {
  const licenseFacadeStub = <any>{
    featureFlagData$: of({ TruEst_DEV_PriceLabourUnit: true }),
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TopazDataAccessStateService, { provide: LicenseFacade, useValue: licenseFacadeStub }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TopazDataAccessStateService);
    expect(subject).toBeTruthy();
  });
});
