import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { Integration } from '../models/responses/integration.model';
import { Report } from '../models/responses/report.model';
import { DistributorOnboardingService } from '../services/distributor-onboarding.service';
import { TestBed } from '@angular/core/testing';
import { DistributorOnboardingEffects } from './distributor-onboarding.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import * as DistributorOnboardingActions from './distributor-onboarding.actions';
import { IntegrationDetails } from '../models/responses/integration-details.model';
import { Transition } from '../models/responses/transition.model';
import { Comment } from '../models/responses/comment.model';
import { CommentCreated } from '../models/responses/comment-created.model';
import { PatchOperation } from '../models/requests/patch-operation.model';
import { HttpResponse } from '@angular/common/http';
import { Activity } from '../models/responses/activity.model';
import { CreateTransition } from '../models/requests/create-transition.model';
import { TransitionCreated } from '../models/responses/transition-created.model';
import { CreateComment } from '../models/requests/create-comment.model';
import { TransitionStepCreated } from '../models/responses/transition-step-created.model';
import { CreateTransitionStep } from '../models/requests/create-transition-step.model';

describe('Distributor Onboarding Effects', () => {
  let actions$: Observable<any> | ReplaySubject<any>;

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
    {
      activityId: 'activity-456',
      transitionStatus: 'Pending',
      integrationStatus: 'OnHold',
      action: 'Integration Started',
      actionBy: 'Normal User',
      actionDateTimeUtc: '2025-06-12T12:00:00Z',
    } as Activity,
  ] as Array<Activity>;

  const mockDistributorOnboardingService = {
    createComment: jest.fn(),
    createTransition: jest.fn(),
    createTransitionStep: jest.fn(),
    updateComment: jest.fn(),
    updateTransition: jest.fn(),
    updateTransitionStep: jest.fn(),
    getIntegrations: jest.fn(),
    getActivities: jest.fn(),
    getIntegrationDetails: jest.fn(),
    generateIntegrationsReport: jest.fn(),
  } as Partial<DistributorOnboardingService>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DistributorOnboardingEffects,
        { provide: DistributorOnboardingService, useValue: mockDistributorOnboardingService },
        provideMockActions(() => actions$),
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    const effects = TestBed.inject(DistributorOnboardingEffects);
    expect(effects).toBeTruthy();
  });

  describe('addComment$', () => {
    it('should dispatch the AddCommentSuccess action when add comment operation succeeds', () => {
      actions$ = of(
        new DistributorOnboardingActions.AddComment({ comment: 'test', integrationId: '123' } as CreateComment)
      );

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createCommentSpy = jest
        .spyOn(distributorOnboardingService, 'createComment')
        .mockReturnValue(of({ commentId: 'comment-123' } as CommentCreated));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.addComment$.subscribe((result) => {
        emits.push(result);
      });

      expect(createCommentSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.AddCommentSuccess('comment-123'));
    });

    it('should dispatch the AddCommentFailure action when add comment operation fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      actions$ = of(
        new DistributorOnboardingActions.AddComment({ comment: 'test', integrationId: '123' } as CreateComment)
      );

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createCommentSpy = jest
        .spyOn(distributorOnboardingService, 'createComment')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.addComment$.subscribe((result) => {
        emits.push(result);
      });

      expect(createCommentSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Add Comment Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.AddCommentFailure('Fake Error'));

      consoleSpy.mockRestore();
    });

    it('should dispatch the AddCommentFailure action when add comment operation returns invalid response', () => {
      actions$ = of(
        new DistributorOnboardingActions.AddComment({ comment: 'test', integrationId: '123' } as CreateComment)
      );

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createCommentSpy = jest
        .spyOn(distributorOnboardingService, 'createComment')
        .mockReturnValue(of(undefined as any));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.addComment$.subscribe((result) => {
        emits.push(result);
      });

      expect(createCommentSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.AddCommentFailure('Failed to add comment.'));
    });
  });

  describe('addTransition$', () => {
    it('should dispatch the AddTransitionSuccess action when add transition operation succeeds', () => {
      let request: CreateTransition = { transitionStatus: 'test', integrationId: '123', startTransition: true };
      actions$ = of(new DistributorOnboardingActions.AddTransition(request));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createTransitionSpy = jest
        .spyOn(distributorOnboardingService, 'createTransition')
        .mockReturnValue(of({ transitionId: 'transition-123' } as TransitionCreated));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.addTransition$.subscribe((result) => {
        emits.push(result);
      });

      expect(createTransitionSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.AddTransitionSuccess('transition-123'));
    });

    it('should dispatch the AddTransitionFailure action when add transition operation fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      let request: CreateTransition = { transitionStatus: 'test', integrationId: '123', startTransition: true };
      actions$ = of(new DistributorOnboardingActions.AddTransition(request));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createTransitionSpy = jest
        .spyOn(distributorOnboardingService, 'createTransition')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.addTransition$.subscribe((result) => {
        emits.push(result);
      });

      expect(createTransitionSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Add Transition Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.AddTransitionFailure('Fake Error'));

      consoleSpy.mockRestore();
    });

    it('should dispatch the AddTransitionFailure action when add transition operation returns invalid response', () => {
      let request: CreateTransition = { transitionStatus: 'test', integrationId: '123', startTransition: true };
      actions$ = of(new DistributorOnboardingActions.AddTransition(request));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createTransitionSpy = jest
        .spyOn(distributorOnboardingService, 'createTransition')
        .mockReturnValue(of(undefined as any));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.addTransition$.subscribe((result) => {
        emits.push(result);
      });

      expect(createTransitionSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(
        new DistributorOnboardingActions.AddTransitionFailure('Failed to add transition.')
      );
    });
  });

  describe('addTransitionStep$', () => {
    it('should dispatch the AddTransitionStepSuccess action when add transition step operation succeeds', () => {
      let request: CreateTransitionStep = {
        startTransitionStep: true,
        transitionId: 'transition-123',
        transitionStepStatus: 'test',
      };
      actions$ = of(new DistributorOnboardingActions.AddTransitionStep(request));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createTransitionStepSpy = jest
        .spyOn(distributorOnboardingService, 'createTransitionStep')
        .mockReturnValue(of({ transitionStepId: 'transition-step-123' } as TransitionStepCreated));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.addTransitionStep$.subscribe((result) => {
        emits.push(result);
      });

      expect(createTransitionStepSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.AddTransitionStepSuccess('transition-step-123'));
    });

    it('should dispatch the AddTransitionStepFailure action when add transition step operation fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      let request: CreateTransitionStep = {
        startTransitionStep: true,
        transitionId: 'transition-123',
        transitionStepStatus: 'test',
      };
      actions$ = of(new DistributorOnboardingActions.AddTransitionStep(request));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createTransitionStepSpy = jest
        .spyOn(distributorOnboardingService, 'createTransitionStep')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.addTransitionStep$.subscribe((result) => {
        emits.push(result);
      });

      expect(createTransitionStepSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Add Transition Step Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.AddTransitionStepFailure('Fake Error'));

      consoleSpy.mockRestore();
    });

    it('should dispatch the AddTransitionStepFailure action when add transition step operation returns invalid response', () => {
      let request: CreateTransitionStep = {
        startTransitionStep: true,
        transitionId: 'transition-123',
        transitionStepStatus: 'test',
      };
      actions$ = of(new DistributorOnboardingActions.AddTransitionStep(request));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createTransitionStepSpy = jest
        .spyOn(distributorOnboardingService, 'createTransitionStep')
        .mockReturnValue(of(undefined as any));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.addTransitionStep$.subscribe((result) => {
        emits.push(result);
      });

      expect(createTransitionStepSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(
        new DistributorOnboardingActions.AddTransitionStepFailure('Failed to add transition step.')
      );
    });
  });

  describe('modifyComment$', () => {
    it('should dispatch the ModifyCommentSuccess action when modify comment operation succeeds', () => {
      const commentId = 'comment-123';
      const updateRequest: PatchOperation = { op: 'Add', path: '/comment', value: 'updated' };

      actions$ = of(new DistributorOnboardingActions.ModifyComment(commentId, [updateRequest]));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const updateCommentSpy = jest
        .spyOn(distributorOnboardingService, 'updateComment')
        .mockReturnValue(of(new HttpResponse<void>({ status: 204 })));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.modifyComment$.subscribe((result) => {
        emits.push(result);
      });

      expect(updateCommentSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.ModifyCommentSuccess());
    });

    it('should dispatch the ModifyCommentFailure action when modify comment operation fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const commentId = 'comment-123';
      const updateRequest: PatchOperation = { op: 'Add', path: '/comment', value: 'updated' };

      actions$ = of(new DistributorOnboardingActions.ModifyComment(commentId, [updateRequest]));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const updateCommentSpy = jest
        .spyOn(distributorOnboardingService, 'updateComment')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.modifyComment$.subscribe((result) => {
        emits.push(result);
      });

      expect(updateCommentSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Modify Comment Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.ModifyCommentFailure('Fake Error'));

      consoleSpy.mockRestore();
    });

    [400, 401, 403, 500].forEach((statusCode) => {
      it(`should dispatch the ModifyCommentFailure action when modify comment operation returns ${statusCode}`, () => {
        const commentId = 'comment-123';
        const updateRequest: PatchOperation = { op: 'Add', path: '/comment', value: 'updated' };

        actions$ = of(new DistributorOnboardingActions.ModifyComment(commentId, [updateRequest]));

        const emits = [] as any[];
        const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
        const updateCommentSpy = jest
          .spyOn(distributorOnboardingService, 'updateComment')
          .mockReturnValue(of(new HttpResponse<void>({ status: statusCode })));

        const effect = TestBed.inject(DistributorOnboardingEffects);
        effect.modifyComment$.subscribe((result) => {
          emits.push(result);
        });

        expect(updateCommentSpy).toHaveBeenCalled();
        expect(emits[0]).toStrictEqual(
          new DistributorOnboardingActions.ModifyCommentFailure('Failed to modify comment.')
        );
      });
    });
  });

  describe('modifyTransition$', () => {
    it('should dispatch the ModifyTransitionSuccess action when modify transition operation succeeds', () => {
      const transitionId = 'transition-123';
      const updateRequest: PatchOperation = { op: 'Add', path: '/transition', value: 'updated' };

      actions$ = of(new DistributorOnboardingActions.ModifyTransition(transitionId, [updateRequest]));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const updateTransitionSpy = jest
        .spyOn(distributorOnboardingService, 'updateTransition')
        .mockReturnValue(of(new HttpResponse<void>({ status: 204 })));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.modifyTransition$.subscribe((result) => {
        emits.push(result);
      });

      expect(updateTransitionSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.ModifyTransitionSuccess());
    });

    it('should dispatch the ModifyTransitionFailure action when modify transition operation fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const transitionId = 'transition-123';
      const updateRequest: PatchOperation = { op: 'Add', path: '/transition', value: 'updated' };

      actions$ = of(new DistributorOnboardingActions.ModifyTransition(transitionId, [updateRequest]));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const updateTransitionSpy = jest
        .spyOn(distributorOnboardingService, 'updateTransition')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.modifyTransition$.subscribe((result) => {
        emits.push(result);
      });

      expect(updateTransitionSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Modify Transition Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.ModifyTransitionFailure('Fake Error'));

      consoleSpy.mockRestore();
    });

    [400, 401, 403, 500].forEach((statusCode) => {
      it(`should dispatch the ModifyTransitionFailure action when modify transition operation returns ${statusCode}`, () => {
        const transitionId = 'transition-123';
        const updateRequest: PatchOperation = { op: 'Add', path: '/transition', value: 'updated' };

        actions$ = of(new DistributorOnboardingActions.ModifyTransition(transitionId, [updateRequest]));

        const emits = [] as any[];
        const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
        const updateTransitionSpy = jest
          .spyOn(distributorOnboardingService, 'updateTransition')
          .mockReturnValue(of(new HttpResponse<void>({ status: statusCode })));

        const effect = TestBed.inject(DistributorOnboardingEffects);
        effect.modifyTransition$.subscribe((result) => {
          emits.push(result);
        });

        expect(updateTransitionSpy).toHaveBeenCalled();
        expect(emits[0]).toStrictEqual(
          new DistributorOnboardingActions.ModifyTransitionFailure('Failed to modify transition.')
        );
      });
    });
  });

  describe('modifyTransitionStep$', () => {
    it('should dispatch the ModifyTransitionStepSuccess action when modify transition step operation succeeds', () => {
      const transitionStepId = 'transition-step-123';
      const updateRequest: PatchOperation = { op: 'Add', path: '/transitionStep', value: 'updated' };

      actions$ = of(new DistributorOnboardingActions.ModifyTransitionStep(transitionStepId, [updateRequest]));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const updateTransitionStepSpy = jest
        .spyOn(distributorOnboardingService, 'updateTransitionStep')
        .mockReturnValue(of(new HttpResponse<void>({ status: 204 })));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.modifyTransitionStep$.subscribe((result) => {
        emits.push(result);
      });

      expect(updateTransitionStepSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.ModifyTransitionStepSuccess());
    });

    it('should dispatch the ModifyTransitionStepFailure action when modify transition step operation fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const transitionStepId = 'transition-step-123';
      const updateRequest: PatchOperation = { op: 'Add', path: '/transitionStep', value: 'updated' };

      actions$ = of(new DistributorOnboardingActions.ModifyTransitionStep(transitionStepId, [updateRequest]));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const updateTransitionStepSpy = jest
        .spyOn(distributorOnboardingService, 'updateTransitionStep')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.modifyTransitionStep$.subscribe((result) => {
        emits.push(result);
      });

      expect(updateTransitionStepSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Modify Transition Step Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.ModifyTransitionStepFailure('Fake Error'));

      consoleSpy.mockRestore();
    });

    [400, 401, 403, 500].forEach((statusCode) => {
      it(`should dispatch the ModifyTransitionStepFailure action when modify transition step operation returns ${statusCode}`, () => {
        const transitionStepId = 'transition-step-123';
        const updateRequest: PatchOperation = { op: 'Add', path: '/transitionStep', value: 'updated' };

        actions$ = of(new DistributorOnboardingActions.ModifyTransitionStep(transitionStepId, [updateRequest]));

        const emits = [] as any[];
        const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
        const updateTransitionStepSpy = jest
          .spyOn(distributorOnboardingService, 'updateTransitionStep')
          .mockReturnValue(of(new HttpResponse<void>({ status: statusCode })));

        const effect = TestBed.inject(DistributorOnboardingEffects);
        effect.modifyTransitionStep$.subscribe((result) => {
          emits.push(result);
        });

        expect(updateTransitionStepSpy).toHaveBeenCalled();
        expect(emits[0]).toStrictEqual(
          new DistributorOnboardingActions.ModifyTransitionStepFailure('Failed to modify transition step.')
        );
      });
    });
  });

  describe('loadIntegrations$', () => {
    it('should dispatch the LoadIntegrationsSuccess action when load operation succeeds', () => {
      actions$ = of(new DistributorOnboardingActions.LoadIntegrations());

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const loadIntegrationsSpy = jest
        .spyOn(distributorOnboardingService, 'getIntegrations')
        .mockReturnValue(of(mockIntegrations));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.loadIntegrations$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadIntegrationsSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.LoadIntegrationsSuccess(mockIntegrations));
    });

    it('should dispatch the LoadIntegrationsFailure action when load succeeds but the response is invalid', () => {
      actions$ = of(new DistributorOnboardingActions.LoadIntegrations());

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const loadIntegrationsSpy = jest
        .spyOn(distributorOnboardingService, 'getIntegrations')
        .mockReturnValue(of(undefined as any));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.loadIntegrations$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadIntegrationsSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(
        new DistributorOnboardingActions.LoadIntegrationsFailure('No integrations found.')
      );
    });

    it('should dispatch the LoadIntegrationsFailure action when load fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      actions$ = of(new DistributorOnboardingActions.LoadIntegrations());

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const loadIntegrationsSpy = jest
        .spyOn(distributorOnboardingService, 'getIntegrations')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.loadIntegrations$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadIntegrationsSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Load Integrations Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.LoadIntegrationsFailure('Fake Error'));

      consoleSpy.mockRestore();
    });
  });

  describe('loadActivities$', () => {
    it('should dispatch the LoadActivitiesSuccess action when load operation succeeds', () => {
      actions$ = of(new DistributorOnboardingActions.LoadActivities('integration-123'));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const loadActivitiesSpy = jest
        .spyOn(distributorOnboardingService, 'getActivities')
        .mockReturnValue(of(mockActivities));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.loadActivities$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadActivitiesSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.LoadActivitiesSuccess(mockActivities));
    });

    it('should dispatch the LoadActivitiesFailure action when load succeeds but the response is invalid', () => {
      actions$ = of(new DistributorOnboardingActions.LoadActivities('integration-123'));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const loadActivitiesSpy = jest
        .spyOn(distributorOnboardingService, 'getActivities')
        .mockReturnValue(of(undefined as any));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.loadActivities$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadActivitiesSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.LoadActivitiesFailure('No activities found.'));
    });

    it('should dispatch the LoadActivitiesFailure action when load fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      actions$ = of(new DistributorOnboardingActions.LoadActivities('integration-123'));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const loadActivitiesSpy = jest
        .spyOn(distributorOnboardingService, 'getActivities')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.loadActivities$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadActivitiesSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Load Activities Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.LoadActivitiesFailure('Fake Error'));

      consoleSpy.mockRestore();
    });
  });

  describe('loadIntegrationDetails$', () => {
    it('should dispatch the LoadIntegrationDetailsSuccess action when load operation succeeds', () => {
      actions$ = of(new DistributorOnboardingActions.LoadIntegrationDetails('integration-123'));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const loadIntegrationDetailsSpy = jest
        .spyOn(distributorOnboardingService, 'getIntegrationDetails')
        .mockReturnValue(of(mockIntegrationDetails));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.loadIntegrationDetails$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadIntegrationDetailsSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(
        new DistributorOnboardingActions.LoadIntegrationDetailsSuccess(mockIntegrationDetails)
      );
    });

    it('should dispatch the LoadIntegrationDetailsFailure action when load succeeds but the response is invalid', () => {
      actions$ = of(new DistributorOnboardingActions.LoadIntegrationDetails('integration-123'));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const loadIntegrationDetailsSpy = jest
        .spyOn(distributorOnboardingService, 'getIntegrationDetails')
        .mockReturnValue(of(undefined as any));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.loadIntegrationDetails$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadIntegrationDetailsSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(
        new DistributorOnboardingActions.LoadIntegrationDetailsFailure('No integration details found.')
      );
    });

    it('should dispatch the LoadIntegrationDetailsFailure action when load fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      actions$ = of(new DistributorOnboardingActions.LoadIntegrationDetails('integration-123'));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const loadIntegrationDetailsSpy = jest
        .spyOn(distributorOnboardingService, 'getIntegrationDetails')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.loadIntegrationDetails$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadIntegrationDetailsSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Load Integration Details Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.LoadIntegrationDetailsFailure('Fake Error'));

      consoleSpy.mockRestore();
    });
  });

  describe('generateIntegrationsReport$', () => {
    it('should dispatch the GenerateIntegrationsReportSuccess action when operation succeeds', () => {
      actions$ = of(new DistributorOnboardingActions.GenerateIntegrationsReport(undefined as any));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const generateIntegrationsReportSpy = jest
        .spyOn(distributorOnboardingService, 'generateIntegrationsReport')
        .mockReturnValue(of(mockReports));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.generateIntegrationsReport$.subscribe((result) => {
        emits.push(result);
      });

      expect(generateIntegrationsReportSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.GenerateIntegrationsReportSuccess(mockReports));
    });

    it('should dispatch the GenerateIntegrationsReportFailure action when operation succeeds but the response is invalid', () => {
      actions$ = of(new DistributorOnboardingActions.GenerateIntegrationsReport(undefined as any));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const generateIntegrationsReportSpy = jest
        .spyOn(distributorOnboardingService, 'generateIntegrationsReport')
        .mockReturnValue(of(undefined as any));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.generateIntegrationsReport$.subscribe((result) => {
        emits.push(result);
      });

      expect(generateIntegrationsReportSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(
        new DistributorOnboardingActions.GenerateIntegrationsReportFailure('No report found.')
      );
    });

    it('should dispatch the GenerateIntegrationsReportFailure action when operation fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      actions$ = of(new DistributorOnboardingActions.GenerateIntegrationsReport(undefined as any));

      const emits = [] as any[];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const generateIntegrationsReportSpy = jest
        .spyOn(distributorOnboardingService, 'generateIntegrationsReport')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.generateIntegrationsReport$.subscribe((result) => {
        emits.push(result);
      });

      expect(generateIntegrationsReportSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Generate Integrations Report Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.GenerateIntegrationsReportFailure('Fake Error'));

      consoleSpy.mockRestore();
    });
  });
});
