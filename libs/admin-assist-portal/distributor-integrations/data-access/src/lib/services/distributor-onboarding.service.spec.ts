import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DistributorOnboardingService } from './distributor-onboarding.service';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { Report } from '../models/responses/report.model';
import { Integration } from '../models/responses/integration.model';
import { DISTRIBUTOR_ONBOARDING_BASE_URI } from '@hcworkspace/admin-assist-portal/app';
import { GenerateReport } from '../models/requests/generate-report.model';
import { IntegrationDetails } from '../models/responses/integration-details.model';
import { Transition } from '../models/responses/transition.model';
import { Comment } from '../models/responses/comment.model';
import { PatchOperation } from '../models/requests/patch-operation.model';
import { CommentCreated } from '../models/responses/comment-created.model';
import { Activity } from '../models/responses/activity.model';
import { CreateTransition } from '../models/requests/create-transition.model';
import { TransitionCreated } from '../models/responses/transition-created.model';
import { CreateComment } from '../models/requests/create-comment.model';
import { CreateTransitionStep } from '../models/requests/create-transition-step.model';
import { TransitionStepCreated } from '../models/responses/transition-step-created.model';

describe('DistributorOnboardingService', () => {
  let mockIntegrationDetails = {
    integrationId: 'integration-123',
    distributorId: '123',
    distributorName: 'Test Distributor 1',
    tsDistributorId: 123,
    status: 'Active',
    type: 'Type A',
    currentTransitionStatus: 'Completed',
    lastAction: 'Integration Completed',
    lastActionBy: 'Admin User',
    lastActionDateTimeUtc: '2024-01-01T12:00:00Z',
    createdDateTimeUtc: '2023-12-01T08:00:00Z',
    isPending: false,
    isPaused: false,
    comments: [] as Array<Comment>,
    transitions: [] as Array<Transition>,
  } as IntegrationDetails;

  let mockIntegrations = [
    {
      integrationId: 'integration-123',
      distributorId: '123',
      distributorName: 'Test Distributor 1',
      tsDistributorId: 123,
      status: 'Active',
      type: 'Type A',
      currentTransitionStatus: 'Completed',
    } as Integration,
    {
      integrationId: 'integration-456',
      distributorId: '456',
      distributorName: 'Test Distributor 2',
      tsDistributorId: 456,
      status: 'Active',
      type: 'Type B',
      currentTransitionStatus: 'In Progress',
    } as Integration,
  ] as Array<Integration>;

  let mockReports = [
    {
      distributorName: 'Test Distributor 1',
      distributorId: '123',
      tsDistributorId: 123,
      integrationType: 'Type A',
      currentStage: 'Completed',
      totalActiveTime: 120,
      totalHoldTime: 30,
      totalElapsedTime: 150,
      lastUpdateBy: 'Admin User',
      isOnHold: false,
    } as Report,
    {
      distributorName: 'Test Distributor 2',
      distributorId: '456',
      tsDistributorId: 456,
      integrationType: 'Type B',
      currentStage: 'In Progress',
      totalActiveTime: 100,
      totalHoldTime: 20,
      totalElapsedTime: 120,
      lastUpdateBy: 'Admin User',
      isOnHold: true,
    } as Report,
  ] as Array<Report>;

  let mockActivities = [
    {
      activityId: 'activity-123',
      transitionStatus: 'Completed',
      integrationStatus: 'Active',
      action: 'Integration Completed',
      actionBy: 'Admin User',
      actionDateTimeUtc: '2024-01-01T12:00:00Z',
    } as Activity,
  ] as Array<Activity>;

  let mockGenerateReportRequest = {
    integrationIds: ['integration-123', 'integration-456'],
  } as GenerateReport;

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

  it('should create a new comment', () => {
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [] as any[];

    const requestPayload = { comment: 'This is a test comment', integrationId: 'integration-123' } as CreateComment;
    const responsePayload = { commentId: 'comment-123' } as CommentCreated;

    subject.createComment(requestPayload).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/comments`);
    request.flush(responsePayload);

    expect(results[0]).toEqual(responsePayload);
    expect(request.request.method).toEqual('POST');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/comments`);
  });

  it('should create a new transition', () => {
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [] as any[];

    const requestPayload = {
      integrationId: 'integration-123',
      startTransition: true,
      transitionStatus: 'InProgress',
    } as CreateTransition;
    const responsePayload = { transitionId: 'transition-123' } as TransitionCreated;

    subject.createTransition(requestPayload).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/transitions`);
    request.flush(responsePayload);

    expect(results[0]).toEqual(responsePayload);
    expect(request.request.method).toEqual('POST');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/transitions`);
  });

  it('should create a new transition step', () => {
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [] as any[];

    const requestPayload = {
      startTransitionStep: true,
      transitionId: 'transition-123',
      transitionStepStatus: 'InProgress',
    } as CreateTransitionStep;
    const responsePayload = { transitionStepId: 'transition-step-123' } as TransitionStepCreated;

    subject.createTransitionStep(requestPayload).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/transitionSteps`);
    request.flush(responsePayload);

    expect(results[0]).toEqual(responsePayload);
    expect(request.request.method).toEqual('POST');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/transitionSteps`);
  });

  it('should modify a comment', () => {
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [] as any[];
    const commentId = 'comment-123';
    const updateRequest: PatchOperation = { op: 'Add', path: '/comment', value: 'updated' };

    subject.updateComment(commentId, [updateRequest]).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/comments/${commentId}`);

    expect(results[0]).toEqual(undefined);
    expect(request.request.method).toEqual('PATCH');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/comments/${commentId}`);
  });

  it('should modify a transition', () => {
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [] as any[];
    const transitionId = 'transition-123';
    const updateRequest: PatchOperation = { op: 'Add', path: '/transition', value: 'updated' };

    subject.updateTransition(transitionId, [updateRequest]).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/transitions/${transitionId}`);

    expect(results[0]).toEqual(undefined);
    expect(request.request.method).toEqual('PATCH');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/transitions/${transitionId}`);
  });

  it('should modify a transition step', () => {
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [] as any[];
    const transitionStepId = 'transition-step-123';
    const updateRequest: PatchOperation = { op: 'Add', path: '/transitionStep', value: 'updated' };

    subject.updateTransitionStep(transitionStepId, [updateRequest]).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/transitionSteps/${transitionStepId}`);

    expect(results[0]).toEqual(undefined);
    expect(request.request.method).toEqual('PATCH');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/transitionSteps/${transitionStepId}`);
  });

  it('should get information about integrations', () => {
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [] as any[];

    subject.getIntegrations().subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/integrations`);
    request.flush(mockIntegrations);

    expect(results[0]).toEqual(mockIntegrations);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/integrations`);
  });

  it('should get information about activities of an integration', () => {
    const integrationId = '123';
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [] as any[];

    subject.getActivities(integrationId).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/activities/${integrationId}`);
    request.flush(mockActivities);

    expect(results[0]).toEqual(mockActivities);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/activities/${integrationId}`);
  });

  it('should get information about an integration', () => {
    const integrationId = '123';
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [] as any[];

    subject.getIntegrationDetails(integrationId).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/integrations/${integrationId}`);
    request.flush(mockIntegrationDetails);

    expect(results[0]).toEqual(mockIntegrationDetails);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/integrations/${integrationId}`);
  });

  it('should generate the integrations report', () => {
    const distributorOnboardingURI = TestBed.inject(DISTRIBUTOR_ONBOARDING_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(DistributorOnboardingService);
    const results = [] as any[];

    subject.generateIntegrationsReport(mockGenerateReportRequest).subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${distributorOnboardingURI}/integrations/report`);
    request.flush(mockReports);

    expect(results[0]).toEqual(mockReports);
    expect(request.request.method).toEqual('POST');
    expect(request.request.url).toEqual(`${distributorOnboardingURI}/integrations/report`);
  });
});
