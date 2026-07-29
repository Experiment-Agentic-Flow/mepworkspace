import { EMPTY, ReplaySubject } from 'rxjs';
import * as DistributorOnboardingActions from './distributor-onboarding.actions';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { DistributorOnboardingFacade } from './distributor-onboarding.facade';
import {
  AddComment,
  AddTransition,
  AddTransitionStep,
  ClearCache,
  GenerateIntegrationsReport,
  LoadActivities,
  LoadIntegrationDetails,
  LoadIntegrations,
  ModifyComment,
  ModifyTransition,
  ModifyTransitionStep,
} from './distributor-onboarding.actions';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { distributorOnboardingQuery } from './distributor-onboarding.selectors';
import { IntegrationDetails } from '../models/responses/integration-details.model';
import { Transition } from '../models/responses/transition.model';
import { Comment } from '../models/responses/comment.model';
import { PatchOperation } from '../models/requests/patch-operation.model';
import { Activity } from '../models/responses/activity.model';
import { CreateTransition } from '../models/requests/create-transition.model';
import { CreateComment } from '../models/requests/create-comment.model';
import { CreateTransitionStep } from '../models/requests/create-transition-step.model';

describe('Distributor Onboarding Facade', () => {
  let actions$: ReplaySubject<any>;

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

  beforeEach(() => {
    actions$ = new ReplaySubject();

    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [
        DistributorOnboardingFacade,
        { provide: Store, useValue: storeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it(`should dispatch 'AddComment' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
    const request = { comment: 'test', integrationId: '123' } as CreateComment;

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.createComment(request);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new AddComment(request));
  });

  it(`should dispatch 'AddTransition' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
    const request = { transitionStatus: 'test', integrationId: '123', startTransition: true } as CreateTransition;

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.createTransition(request);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new AddTransition(request));
  });

  it(`should dispatch 'AddTransitionStep' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
    const request = {
      startTransitionStep: true,
      transitionId: 'transition-123',
      transitionStepStatus: 'test',
    } as CreateTransitionStep;

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.createTransitionStep(request);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new AddTransitionStep(request));
  });

  it(`should dispatch 'ModifyComment' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
    const commentId = 'comment-123';
    const updateRequest: PatchOperation = { op: 'Add', path: '/comment', value: 'updated' };

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.updateComment(commentId, [updateRequest]);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ModifyComment(commentId, [updateRequest]));
  });

  it(`should dispatch 'ModifyTransition' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
    const transitionId = 'transition-123';
    const updateRequest: PatchOperation = { op: 'Add', path: '/transition', value: 'updated' };

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.updateTransition(transitionId, [updateRequest]);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ModifyTransition(transitionId, [updateRequest]));
  });

  it(`should dispatch 'ModifyTransitionStep' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
    const transitionStepId = 'transition-step-123';
    const updateRequest: PatchOperation = { op: 'Add', path: '/transitionStep', value: 'updated' };

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.updateTransitionStep(transitionStepId, [updateRequest]);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ModifyTransitionStep(transitionStepId, [updateRequest]));
  });

  it(`should dispatch 'LoadIntegrations' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.getIntegrations();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadIntegrations());
  });

  it(`should dispatch 'LoadActivities' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.getActivities('integration-123');
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadActivities('integration-123'));
  });

  it(`should dispatch 'LoadIntegrationDetails' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.getIntegrationDetails('integration-123');
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadIntegrationDetails('integration-123'));
  });

  it(`should dispatch 'GenerateIntegrationsReport' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.generateIntegrationsReport(undefined as any);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new GenerateIntegrationsReport(undefined as any));
  });

  it(`should dispatch 'ClearCache' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.clearCache();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new ClearCache());
  });

  it('should provide integrations from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === distributorOnboardingQuery.getIntegrations ? hot('a', { a: 'integrations' }) : hot('-')
      );

    const component = TestBed.inject(DistributorOnboardingFacade);
    expect(component.integrations$).toBeObservable(hot('a', { a: 'integrations' }));
  });

  it('should provide activities from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === distributorOnboardingQuery.getActivities ? hot('a', { a: mockActivities }) : hot('-')
      );

    const component = TestBed.inject(DistributorOnboardingFacade);
    expect(component.activities$).toBeObservable(hot('a', { a: mockActivities }));
  });

  it('should provide integration details from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === distributorOnboardingQuery.getIntegrationDetails
          ? hot('a', { a: mockIntegrationDetails })
          : hot('-')
      );

    const component = TestBed.inject(DistributorOnboardingFacade);
    expect(component.integrationDetails$).toBeObservable(hot('a', { a: mockIntegrationDetails }));
  });

  it('should capture integrations report array from action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.integrationsReport$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.GenerateIntegrationsReportSuccess({ report: mockReports }));

    expect(emits[0]).toEqual({ report: mockReports });
  });

  it('should capture add comment success action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];

    subject.isAddCommentSuccess$.subscribe((success) => emits.push(success));

    actions$.next(new DistributorOnboardingActions.AddCommentSuccess('123'));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.AddCommentSuccess('123'));
  });

  it('should capture add comment failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isAddCommentFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.AddCommentFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.AddCommentFailure({ error: 'error' }));
  });

  it('should capture add transition success action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];

    subject.isAddTransitionSuccess$.subscribe((success) => emits.push(success));

    actions$.next(new DistributorOnboardingActions.AddTransitionSuccess('123'));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.AddTransitionSuccess('123'));
  });

  it('should capture add transition failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isAddTransitionFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.AddTransitionFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.AddTransitionFailure({ error: 'error' }));
  });

  it('should capture add transition step success action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];

    subject.isAddTransitionStepSuccess$.subscribe((success) => emits.push(success));

    actions$.next(new DistributorOnboardingActions.AddTransitionStepSuccess('123'));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.AddTransitionStepSuccess('123'));
  });

  it('should capture add transition step failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isAddTransitionStepFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.AddTransitionStepFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.AddTransitionStepFailure({ error: 'error' }));
  });

  it('should capture modify comment success action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];

    subject.isModifyCommentSuccess$.subscribe((success) => emits.push(success));

    actions$.next(new DistributorOnboardingActions.ModifyCommentSuccess());

    expect(emits[0]).toEqual(new DistributorOnboardingActions.ModifyCommentSuccess());
  });

  it('should capture modify comment failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isModifyCommentFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.ModifyCommentFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.ModifyCommentFailure({ error: 'error' }));
  });

  it('should capture modify transition success action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];

    subject.isModifyTransitionSuccess$.subscribe((success) => emits.push(success));

    actions$.next(new DistributorOnboardingActions.ModifyTransitionSuccess());

    expect(emits[0]).toEqual(new DistributorOnboardingActions.ModifyTransitionSuccess());
  });

  it('should capture modify transition failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isModifyTransitionFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.ModifyTransitionFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.ModifyTransitionFailure({ error: 'error' }));
  });

  it('should capture modify transition step success action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];

    subject.isModifyTransitionStepSuccess$.subscribe((success) => emits.push(success));

    actions$.next(new DistributorOnboardingActions.ModifyTransitionStepSuccess());

    expect(emits[0]).toEqual(new DistributorOnboardingActions.ModifyTransitionStepSuccess());
  });

  it('should capture modify transition step failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isModifyTransitionStepFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.ModifyTransitionStepFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.ModifyTransitionStepFailure({ error: 'error' }));
  });

  it('should capture load integrations failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isLoadIntegrationsFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.LoadIntegrationsFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.LoadIntegrationsFailure({ error: 'error' }));
  });

  it('should capture load activities failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isLoadActivitiesFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.LoadActivitiesFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.LoadActivitiesFailure({ error: 'error' }));
  });

  it('should capture load integration details failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isLoadIntegrationDetailsFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.LoadIntegrationDetailsFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.LoadIntegrationDetailsFailure({ error: 'error' }));
  });

  it('should capture generate integrations report failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isGenerateIntegrationsReportFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.GenerateIntegrationsReportFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.GenerateIntegrationsReportFailure({ error: 'error' }));
  });
});
