import { TestBed } from '@angular/core/testing';
import { IntegrationCreated } from '../models/distributor-onboarding-service/responses/integration-created.model';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DistributorOnboardingService } from './distributor-onboarding.service';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { DISTRIBUTOR_ONBOARDING_BASE_URI } from './token';
import { CreateIntegration } from '../models/distributor-onboarding-service/requests/create-integration.model';

describe('DistributorOnboardingService', () => {
  const mockIntegrationCreated = {
    integrationId: '12345',
  } as IntegrationCreated;

  const mockCreateIntegrationRequest = {
    distributorId: 'distributor123',
    type: 'TypeA',
  } as CreateIntegration;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DistributorOnboardingService,
        { provide: DISTRIBUTOR_ONBOARDING_BASE_URI, useFactory: () => 'http://distributor-onboarding' },
        { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' },
      ],
    });
  });

  it('should be created', () => {
    const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
    expect(distributorOnboardingService).toBeTruthy();
  });

  it('should create a new integration by calling the POST endpoint', () => {
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [];

    subject.createIntegration(mockCreateIntegrationRequest).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/integrations`);
    request.flush(mockIntegrationCreated);

    expect(results[0]).toEqual(mockIntegrationCreated);
    expect(request.request.method).toEqual('POST');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/integrations`);
  });
});
