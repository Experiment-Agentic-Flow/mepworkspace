import { PipeTransform, Pipe } from '@angular/core';
import { TransitionStatusEnum } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';

@Pipe({ name: 'transitionStatus', standalone: false })
export class TransitionStatusPipe implements PipeTransform {
  transform(transitionStatus: TransitionStatusEnum): string {
    switch (transitionStatus) {
      case TransitionStatusEnum.IntegrationStarted:
        return 'Integration Started';
      case TransitionStatusEnum.ProofOfDelivery:
        return 'Proof of Delivery';
      case TransitionStatusEnum.KickoffCall:
        return 'Kickoff Call';
      case TransitionStatusEnum.FileLoad:
        return 'File Load';
      case TransitionStatusEnum.Discovery:
        return 'Discovery';
      case TransitionStatusEnum.BuildAndConfigure:  
        return 'Build and Configure';
      case TransitionStatusEnum.TestingAndValidation:
        return 'Testing and Validation';
      case TransitionStatusEnum.GoLive:
        return 'Go Live';
      case TransitionStatusEnum.AddToNetwork:
        return 'Add to Network';
      case TransitionStatusEnum.TransitionToSupport:
        return 'Transition to Support';
      case TransitionStatusEnum.IntegrationCompleted:
        return 'Integration Completed';
      default:
        return 'No status available';
    }
  }
}