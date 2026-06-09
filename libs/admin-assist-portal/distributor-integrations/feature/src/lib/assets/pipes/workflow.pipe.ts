import { PipeTransform, Pipe } from '@angular/core';
import { IntegrationTypeEnum } from '@hcworkspace/admin-assist-portal/app';
import { IntegrationStatusEnum, TransitionStatusEnum } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';

@Pipe({ name: 'workflow', standalone: false })
export class WorkflowPipe implements PipeTransform {
  private readonly workflowLabels: Record<string | number, string> = {
    [TransitionStatusEnum.IntegrationStarted]: 'Integration Started',
    [TransitionStatusEnum.ProofOfDelivery]: 'Proof of Delivery Complete',
    [TransitionStatusEnum.KickoffCall]: 'Kickoff Call',
    [TransitionStatusEnum.FileLoad]: 'File Load',
    [TransitionStatusEnum.Discovery]: 'Discovery',
    [TransitionStatusEnum.BuildAndConfigure]: 'Build and Configure',
    [TransitionStatusEnum.TestingAndValidation]: 'Testing and Validation',
    [TransitionStatusEnum.GoLive]: 'Go Live',
    [TransitionStatusEnum.AddToNetwork]: 'Add to Network',
    [TransitionStatusEnum.TransitionToSupport]: 'Transition to Support',
    [TransitionStatusEnum.IntegrationCompleted]: 'Integration Complete',

    [IntegrationTypeEnum.Manual]: 'Manual',
    [IntegrationTypeEnum.Pricing]: 'Pricing',
    [IntegrationTypeEnum.Procurement]: 'Procurement',
    
    [IntegrationStatusEnum.Pending]: 'Pending',
    [IntegrationStatusEnum.Started]: 'Started',
    [IntegrationStatusEnum.OnHold]: 'On Hold',
    [IntegrationStatusEnum.Resumed]: 'Resumed',
    [IntegrationStatusEnum.Completed]: 'Completed'
  };
  
  transform(workflow: TransitionStatusEnum | IntegrationTypeEnum | IntegrationStatusEnum): string {
    return this.workflowLabels[workflow] ?? 'No status available';
  }
}