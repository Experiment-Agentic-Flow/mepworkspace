import { takeoffOrchestratorQuery } from './takeoff-orchestrator.selectors';

describe('TakeoffOrchestrator Selectors', () => {
  it("getUnlinkSuccessResult() should return the value of 'unlinkInformation.success'", () => {
    const expected = true;
    const storeState = { takeoffOrchestrator: { unlinkInformation: { success: expected } } };
    const result = takeoffOrchestratorQuery.getUnlinkSuccessResult(storeState);

    expect(result).toEqual(expected);
  });

  it("getDeleteSuccessResult() should return the value of 'deleteInformation.success'", () => {
    const expected = true;
    const storeState = { takeoffOrchestrator: { deleteInformation: { success: expected } } };
    const result = takeoffOrchestratorQuery.getDeleteSuccessResult(storeState);

    expect(result).toEqual(expected);
  });
});
