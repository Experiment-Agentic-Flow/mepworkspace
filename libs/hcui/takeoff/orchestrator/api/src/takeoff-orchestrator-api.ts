export abstract class TakeoffOrchestratorApi {
  abstract createTakeoffHubConnection(estimateId: string, userId: string);
  abstract disconnectTakeoffHub(estimateId: string, userId: string);
  abstract updateTakeoffByScaleChange(drawingId: string, scaleMultiplierRatio: number);
}
