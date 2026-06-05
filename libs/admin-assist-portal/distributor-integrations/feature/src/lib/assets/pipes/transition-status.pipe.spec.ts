import { TransitionStatusPipe } from "./transition-status.pipe";
import { TransitionStatusEnum } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';

describe('TransitionStatusPipe', () => {
  let pipe: TransitionStatusPipe;

  beforeEach(() => {
    pipe = new TransitionStatusPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  [
    { data: TransitionStatusEnum.AddToNetwork, result: 'Add to Network' },
    { data: TransitionStatusEnum.BuildAndConfigure, result: 'Build and Configure' },
    { data: TransitionStatusEnum.Discovery, result: 'Discovery' },
    { data: TransitionStatusEnum.FileLoad, result: 'File Load' },
    { data: TransitionStatusEnum.GoLive, result: 'Go Live' },
    { data: TransitionStatusEnum.IntegrationCompleted, result: 'Integration Complete' },
    { data: TransitionStatusEnum.IntegrationStarted, result: 'Integration Started' },
    { data: TransitionStatusEnum.KickoffCall, result: 'Kickoff Call' },
    { data: TransitionStatusEnum.ProofOfDelivery, result: 'Proof of Delivery Complete' },
    { data: TransitionStatusEnum.TestingAndValidation, result: 'Testing and Validation' },
    { data: TransitionStatusEnum.TransitionToSupport, result: 'Transition to Support' },
    { data: undefined as unknown as TransitionStatusEnum, result: 'No status available' },
  ].forEach((testData) =>
  it(`should convert the transition status to the right one if is: ${testData.data}`, () => {
    const result = pipe.transform(testData.data);
    
    expect(result).toBe(testData.result);
  }));
});