import { takeoffOrchestratorQuery } from './takeoff-orchestrator.selectors';

describe('TakeoffOrchestrator Selectors', () => {
  it("getUnlinkSuccessResult() should return the value of 'unlinkInformation.success'", () => {
    const expected = true;
    const storeState = { takeoffOrchestrator: { unlinkInformation: { success: expected } } };
    const result = takeoffOrchestratorQuery.getUnlinkSuccessResult(storeState);

    expect(result).toEqual(expected);
  });

  it("getDeleteTakeoffSuccessResult() should return the value of 'deleteTakeoffInformation.success'", () => {
    const expected = true;
    const storeState = { takeoffOrchestrator: { deleteTakeoffInformation: { success: expected } } };
    const result = takeoffOrchestratorQuery.getDeleteTakeoffSuccessResult(storeState);

    expect(result).toEqual(expected);
  });

  it("getLinkSuccessResult() should return the value of 'linkInformation.success'", () => {
    const expected = true;
    const storeState = { takeoffOrchestrator: { linkInformation: { success: expected } } };
    const result = takeoffOrchestratorQuery.getLinkSuccessResult(storeState);

    expect(result).toEqual(expected);
  });

  it("getLinkFailedResult() should return the value of 'isLinkedFailed'", () => {
    const expected = true;
    const storeState = { takeoffOrchestrator: { isLinkedFailed: true } };
    const result = takeoffOrchestratorQuery.getLinkFailedResult(storeState);

    expect(result).toEqual(expected);
  });
});
