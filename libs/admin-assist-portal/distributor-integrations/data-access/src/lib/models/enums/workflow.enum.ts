import { IntegrationTypeEnum } from "@hcworkspace/admin-assist-portal/app";
import { TransitionStatusEnum } from "./transition-status.enum";

const CommonWorkflow: TransitionStatusEnum[] = [
  TransitionStatusEnum.IntegrationStarted,
  TransitionStatusEnum.ProofOfDelivery,
  TransitionStatusEnum.KickoffCall,
  TransitionStatusEnum.Discovery,
  TransitionStatusEnum.BuildAndConfigure,
  TransitionStatusEnum.TestingAndValidation,
  TransitionStatusEnum.GoLive,
  TransitionStatusEnum.AddToNetwork,
  TransitionStatusEnum.TransitionToSupport,
  TransitionStatusEnum.IntegrationCompleted,
];

const ManualWorkflow: TransitionStatusEnum[] = [
  TransitionStatusEnum.IntegrationStarted,
  TransitionStatusEnum.ProofOfDelivery,
  TransitionStatusEnum.KickoffCall,
  TransitionStatusEnum.FileLoad,
  TransitionStatusEnum.TestingAndValidation,
  TransitionStatusEnum.GoLive,
  TransitionStatusEnum.AddToNetwork,
  TransitionStatusEnum.TransitionToSupport,
  TransitionStatusEnum.IntegrationCompleted,
];

export const workflowByIntegrationType: Record<string, TransitionStatusEnum[]> = {
  [IntegrationTypeEnum.Manual]: ManualWorkflow,
  [IntegrationTypeEnum.Pricing]: CommonWorkflow,
  [IntegrationTypeEnum.Procurement]: CommonWorkflow,
};