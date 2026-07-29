import { IntegrationTypeEnum } from '@hcworkspace/admin-assist-portal/app';
import { ActionPipe, IntegrationStatusBadgePipe, WorkflowPipe } from './workflow.pipe';
import {
  ActionEnum,
  IntegrationStatusEnum,
  TransitionStatusEnum,
  TransitionStepStatusEnum,
} from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';

describe('WorkflowPipe', () => {
  let actionPipe: ActionPipe;
  let workflowPipe: WorkflowPipe;
  let integrationStatusBadgePipe: IntegrationStatusBadgePipe;

  beforeEach(() => {
    actionPipe = new ActionPipe();
    workflowPipe = new WorkflowPipe();
    integrationStatusBadgePipe = new IntegrationStatusBadgePipe();
  });

  it('should create the action pipe', () => {
    expect(actionPipe).toBeTruthy();
  });

  it('should create the workflow pipe', () => {
    expect(workflowPipe).toBeTruthy();
  });

  it('should create the integration status badge pipe', () => {
    expect(integrationStatusBadgePipe).toBeTruthy();
  });

  [
    { data: TransitionStatusEnum.IntegrationStarted, result: 'Integration Started' },
    { data: TransitionStatusEnum.ProofOfDelivery, result: 'Proof of Delivery Complete' },
    { data: TransitionStatusEnum.KickoffCall, result: 'Kickoff Call' },
    { data: TransitionStatusEnum.FileLoad, result: 'File Load' },
    { data: TransitionStatusEnum.Discovery, result: 'Discovery' },
    { data: TransitionStatusEnum.BuildAndConfigure, result: 'Build and Configure' },
    { data: TransitionStatusEnum.TestingAndValidation, result: 'Testing and Validation' },
    { data: TransitionStatusEnum.GoLive, result: 'Go-Live' },
    { data: TransitionStatusEnum.AddToNetwork, result: 'Add to The Network' },
    { data: TransitionStatusEnum.TransitionToSupport, result: 'Transition to Support' },
    { data: TransitionStatusEnum.IntegrationCompleted, result: 'Integration Complete' },
    { data: IntegrationTypeEnum.Manual, result: 'Manual' },
    { data: IntegrationTypeEnum.Pricing, result: 'Pricing' },
    { data: IntegrationStatusEnum.Pending, result: 'Pending' },
    { data: IntegrationStatusEnum.Started, result: 'Started' },
    { data: IntegrationStatusEnum.OnHold, result: 'On Hold' },
    { data: IntegrationStatusEnum.Resumed, result: 'Resumed' },
    { data: IntegrationStatusEnum.Completed, result: 'Completed' },
    { data: undefined as unknown as TransitionStatusEnum, result: 'No status available' },
  ].forEach((testData) =>
    it(`should convert the transition status to the right one if is: ${testData.data}`, () => {
      const result = workflowPipe.transform(testData.data);

      expect(result).toBe(testData.result);
    })
  );

  [
    { data: IntegrationStatusEnum.Pending, result: 'high-contrast' },
    { data: IntegrationStatusEnum.Started, result: 'primary' },
    { data: IntegrationStatusEnum.Completed, result: 'primary' },
    { data: IntegrationStatusEnum.OnHold, result: 'secondary' },
    { data: IntegrationStatusEnum.Resumed, result: 'success' },
    { data: undefined as unknown as IntegrationStatusEnum, result: 'primary' },
  ].forEach((testData) =>
    it(`should convert the integration status to the right badge if is: ${testData.data}`, () => {
      const result = integrationStatusBadgePipe.transform(testData.data);

      expect(result).toBe(testData.result);
    })
  );

  [
    { data: { action: ActionEnum.IntegrationStarted }, result: 'New Integration Started' },
    { data: { action: ActionEnum.IntegrationCompleted }, result: 'Integration Completed' },
    { data: { action: ActionEnum.CommentAdded }, result: 'Comment Added' },
    { data: { action: ActionEnum.CommentDeleted }, result: 'Comment Deleted' },
    { data: { action: ActionEnum.CommentEdited }, result: 'Comment Edited' },
    {
      data: {
        action: ActionEnum.TransitionStarted,
        transitionStatus: TransitionStatusEnum.Discovery,
        integrationStatus: IntegrationStatusEnum.Started,
      },
      result: 'Discovery Started',
    },
    {
      data: {
        action: ActionEnum.TransitionCompleted,
        transitionStatus: TransitionStatusEnum.Discovery,
        integrationStatus: IntegrationStatusEnum.Completed,
      },
      result: 'Discovery Completed',
    },
    { data: { action: ActionEnum.TransitionResumed }, result: 'Progress Resumed' },
    {
      data: {
        action: ActionEnum.TransitionPlacedOnHold,
        transitionStatus: TransitionStatusEnum.Discovery,
      },
      result: 'Discovery placed on hold',
    },
    { data: { action: ActionEnum.TransitionPending }, result: 'Pending Action' },
    {
      data: {
        action: ActionEnum.TransitionStepStarted,
        transitionStepStatus: TransitionStepStatusEnum.ProductFileValidation,
      },
      result: 'Product File Validation sub step started',
    },
    {
      data: {
        action: ActionEnum.TransitionStepCompleted,
        transitionStepStatus: TransitionStepStatusEnum.ProductFileValidation,
      },
      result: 'Product File Validation sub step completed',
    },
    {
      data: {
        action: ActionEnum.TransitionStepPlacedOnHold,
        transitionStepStatus: TransitionStepStatusEnum.ProductFileValidation,
      },
      result: 'Product File Validation sub step placed on hold',
    },
    {
      data: {
        action: ActionEnum.TransitionStepResumed,
        transitionStepStatus: TransitionStepStatusEnum.ProductFileValidation,
      },
      result: 'Product File Validation sub step resumed',
    },
    { data: { action: undefined as unknown as ActionEnum }, result: 'No action available' },
  ].forEach((testData) =>
    it(`should convert the action to the right one if is: ${testData.data}`, () => {
      const result = actionPipe.transform(testData.data);

      expect(result).toBe(testData.result);
    })
  );
});
