import { TestBed } from '@angular/core/testing';
import { LivecountJobsFeatureStateService } from './livecount-jobs-feature-state.service';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

describe('LivecountJobsFeatureStateService', () => {
  beforeEach(() => {
    const estimatesFacade = {
      loadAll() {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [LivecountJobsFeatureStateService, { provide: EstimatesFacade, useFactory: () => estimatesFacade }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LivecountJobsFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('should load all estimates', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    spyOn(estimatesFacade, 'loadAll');
    const service: LivecountJobsFeatureStateService = TestBed.inject(LivecountJobsFeatureStateService);

    service.loadAllEstimates();

    expect(estimatesFacade.loadAll).toHaveBeenCalled();
  });
});
