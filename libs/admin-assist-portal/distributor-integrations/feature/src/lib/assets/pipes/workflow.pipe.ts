import { PipeTransform, Pipe } from '@angular/core';
import { IntegrationTypeEnum } from '@hcworkspace/admin-assist-portal/app';
import { ActionEnum, IntegrationStatusEnum, TransitionStatusEnum } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';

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

@Pipe({ name: 'integrationStatusBadge', standalone: false })
export class IntegrationStatusBadgePipe implements PipeTransform {
  transform(status: string): string {
    switch (status) {
      case IntegrationStatusEnum.Pending:
        return 'high-contrast';
      case IntegrationStatusEnum.Started:
      case IntegrationStatusEnum.Completed:
        return 'primary';
      case IntegrationStatusEnum.OnHold:
        return 'secondary';
      case IntegrationStatusEnum.Resumed:
        return 'success';
      default:
        return 'primary';
    }
  }
}

@Pipe({ name: 'action', standalone: false })
export class ActionPipe implements PipeTransform {
  transform(action: ActionEnum): string {
    switch (action) {
      case ActionEnum.IntegrationStarted:
        return 'New Integration Started';
      case ActionEnum.CommentAdded:
        return 'Comment Added';
      case ActionEnum.CommentEdited:
        return 'Comment Edited';
      case ActionEnum.CommentDeleted:
        return 'Comment Deleted';
      default:
        return 'No action available';
    }
  }
}