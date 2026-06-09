import { IntegrationTypeEnum } from "@hcworkspace/admin-assist-portal/app";
import { WorkflowPipe } from "./workflow.pipe";
import { IntegrationStatusEnum, TransitionStatusEnum } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';

describe('WorkflowPipe', () => {
  let pipe: WorkflowPipe;

  beforeEach(() => {
    pipe = new WorkflowPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  [
    { data: TransitionStatusEnum.IntegrationStarted, result: 'Integration Started' },
    { data: TransitionStatusEnum.ProofOfDelivery, result: 'Proof of Delivery Complete' },
    { data: TransitionStatusEnum.KickoffCall, result: 'Kickoff Call' },
    { data: TransitionStatusEnum.FileLoad, result: 'File Load' },
    { data: TransitionStatusEnum.Discovery, result: 'Discovery' },
    { data: TransitionStatusEnum.BuildAndConfigure, result: 'Build and Configure' },
    { data: TransitionStatusEnum.TestingAndValidation, result: 'Testing and Validation' },
    { data: TransitionStatusEnum.GoLive, result: 'Go Live' },
    { data: TransitionStatusEnum.AddToNetwork, result: 'Add to Network' },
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
    const result = pipe.transform(testData.data);
    
    expect(result).toBe(testData.result);
  }));
});