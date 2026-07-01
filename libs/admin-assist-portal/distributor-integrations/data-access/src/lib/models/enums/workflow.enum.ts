import { IntegrationTypeEnum } from "@hcworkspace/admin-assist-portal/app";
import { TransitionStatusEnum } from "./transition-status.enum";
import { TransitionStepStatusEnum } from "./transition-step-status.enum";

type WorkflowStep = {
  status: TransitionStatusEnum;
  children?: TransitionStepStatusEnum[];
};

const CommonWorkflow: WorkflowStep[] = [
  { status: TransitionStatusEnum.IntegrationStarted },
  { status: TransitionStatusEnum.ProofOfDelivery },
  { status: TransitionStatusEnum.KickoffCall },
  { status: TransitionStatusEnum.Discovery },
  { status: TransitionStatusEnum.BuildAndConfigure },
  {
    status: TransitionStatusEnum.TestingAndValidation,
    children: [
      TransitionStepStatusEnum.ProductFileValidation,
      TransitionStepStatusEnum.BoomiConnectionTesting,
    ],
  },
  { status: TransitionStatusEnum.GoLive },
  { status: TransitionStatusEnum.AddToNetwork },
  { status: TransitionStatusEnum.TransitionToSupport },
  { status: TransitionStatusEnum.IntegrationCompleted },
];

const ManualWorkflow: WorkflowStep[] = [
  { status: TransitionStatusEnum.IntegrationStarted },
  { status: TransitionStatusEnum.ProofOfDelivery },
  { status: TransitionStatusEnum.KickoffCall },
  { status: TransitionStatusEnum.FileLoad },
  {
    status: TransitionStatusEnum.TestingAndValidation,
    children: [
      TransitionStepStatusEnum.ProductFileValidation,
      TransitionStepStatusEnum.BoomiConnectionTesting,
    ],
  },
  { status: TransitionStatusEnum.GoLive },
  { status: TransitionStatusEnum.AddToNetwork },
  { status: TransitionStatusEnum.TransitionToSupport },
  { status: TransitionStatusEnum.IntegrationCompleted },
];

export const workflowByIntegrationType: Record<string, WorkflowStep[]> = {
  [IntegrationTypeEnum.Manual]: ManualWorkflow,
  [IntegrationTypeEnum.Pricing]: CommonWorkflow,
  [IntegrationTypeEnum.Procurement]: CommonWorkflow,
};