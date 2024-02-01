import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { Discriminator } from '@hcworkspace/shared/application-settings/model';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { SharedEstimatingSymbolPointsFeatureStateService } from './shared-estimating-symbol-points-feature-state.service';

describe('SharedEstimatingSymbolPointsFeatureStateService', () => {
  let applicationSettingsFacade: ApplicationSettingsFacade;
  let service: SharedEstimatingSymbolPointsFeatureStateService;

  beforeEach(() => {
    applicationSettingsFacade = MockService(ApplicationSettingsFacade, {
      region$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [{ provide: ApplicationSettingsFacade, useValue: applicationSettingsFacade }],
    });
    service = TestBed.inject(SharedEstimatingSymbolPointsFeatureStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set the region from applicationSettingsFacade', () => {
    const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    applicationSettingsFacade.region$ = hot('a', { a: Discriminator.US });

    const subject = TestBed.inject(SharedEstimatingSymbolPointsFeatureStateService);

    subject.region$.subscribe((region) => {
      expect(region).toEqual(Discriminator.US);
    });
  });
});
