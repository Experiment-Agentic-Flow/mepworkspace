/** Hub name registered on the backend unified hub endpoint */
export const QTO_HUB_NAME = 'QuantityTakeoffHub';

/** Hub name registered on the orchestrator service endpoint */
export const ORCHESTRATOR_HUB_NAME = 'OrchestratorHub';

/** SignalR event names emitted by the unified QTO hub */
export const QTO_HUB_EVENTS = {
  DeleteModelsSuccess: 'DeleteModelsSuccess',
  DeleteModelsFailure: 'DeleteModelsFailure',
  DeleteTakeoffEntriesSuccess: 'DeleteTakeoffEntriesSuccess',
  DeleteTakeoffEntriesFailure: 'DeleteTakeoffEntriesFailure',
  SaveTakeoffWithAnnotationsSuccess: 'SaveTakeoffWithAnnotationsSuccess',
  SaveTakeoffWithAnnotationsFailure: 'SaveTakeoffWithAnnotationsFailure',
} as const;

/** SignalR event names emitted by the orchestrator hub */
export const ORCHESTRATOR_HUB_EVENTS = {
  ModelConversionCompleted: 'ModelConversionCompleted',
  ModelConversionFailed: 'ModelConversionFailed',
  ModelConversionProgressUpdated: 'ModelConversionProgressUpdated',
} as const;
