import { takeoffOrchestratorQuery } from './takeoff-orchestrator.selectors';

describe('TakeoffOrchestrator Selectors', () => {
  it("getUnlinkSuccessResult() should return the value of 'unlinkInformation.success'", () => {
    const expected = true;
    const storeState = { takeoffOrchestrator: { unlinkInformation: { success: expected } } };
    const result = takeoffOrchestratorQuery.getUnlinkSuccessResult(storeState);

    expect(result).toEqual(expected);
  });

  it("getUnlinkErrorInformation() should return the value of 'unlinkErrorInformation'", () => {
    const unlinkErrorInformation = { errorMessage: 'My error' };
    const storeState = { takeoffOrchestrator: { unlinkErrorInformation: unlinkErrorInformation } };
    const result = takeoffOrchestratorQuery.getUnlinkErrorInformation(storeState);

    expect(result).toEqual(unlinkErrorInformation);
  });

  it("getDeleteTakeoffSuccessResult() should return the value of 'deleteTakeoffInformation.success'", () => {
    const expected = true;
    const storeState = { takeoffOrchestrator: { deleteTakeoffInformation: { success: expected } } };
    const result = takeoffOrchestratorQuery.getDeleteTakeoffSuccessResult(storeState);

    expect(result).toEqual(expected);
  });

  it("getLinkSuccessResult() should return the value of 'linkInformation.success'", () => {
    const expected = { success: true, estimateLineItemId: '', annotationGroupId: null, itemDescription: '' };    
    const storeState = { takeoffOrchestrator: { linkInformation: expected } };
    const result = takeoffOrchestratorQuery.getLinkSuccessResult(storeState);

    expect(result).toEqual(expected);
  });

  it("getLinkErrorInformation() should return the value of 'linkErrorInformation'", () => {
    const expected = { errorMessage: "error"};
    const storeState = { takeoffOrchestrator: { linkErrorInformation: { errorMessage: "error" } } };
    const result = takeoffOrchestratorQuery.getLinkErrorInformation(storeState);

    expect(result).toEqual(expected);
  });

  it("getDeleteTakeoffInformation () should return the value of 'deleteTakeoffInformation'", () => {
    const expected = { success: true, annotationGroupId: 'annotationGroupId', annotationGroupIdList: ['annotationGroupId1'] };
    const storeState = { takeoffOrchestrator: { deleteTakeoffInformation: expected } };
    const result = takeoffOrchestratorQuery.getDeleteTakeoffInformation(storeState);

    expect(result).toEqual(expected);
  });

  it("getDeleteErrorInformation() should return the value of 'deleteErrorInformation'", () => {
    const deleteErrorInformation = { errorMessage: 'error on delete' };
    const storeState = { takeoffOrchestrator: { deleteErrorInformation: deleteErrorInformation } };
    const result = takeoffOrchestratorQuery.getDeleteErrorInformation(storeState);

    expect(result).toEqual(deleteErrorInformation);
  });
  
  it("getUpdateScaleInformation() should return the value of 'updateScaleInformation'", () => {
    const updateScaleInformation = {success: true};
    const storeState = { takeoffOrchestrator: { updateScaleInformation: updateScaleInformation } };
    const result = takeoffOrchestratorQuery.getUpdateScaleInformation(storeState);

    expect(result).toEqual(updateScaleInformation);
  });
});
