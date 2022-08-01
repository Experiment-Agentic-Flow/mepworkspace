import { EstimatesLoaded, EstimateCreated, CreateEstimateError, EstimateSelected, SelectEstimateError, EstimateUpdated, UpdateEstimateError, EstimateDeleted, DeleteEstimateError, ClearDeletedEstimate, ClearEstimatesState, EstimatesLoadError } from './estimates.actions';
import { EcuiEstimatesState, estimatesReducer, initialEstimatesState } from './estimates.reducer';
import { MEPEstimateDto } from '../models/dto/estimate';

describe('Estimates Reducer', () => {
  const createEstimate = (
    id: string,
    name: string = '',
    estimatorName: string = '',
    createdDate: Date = undefined,
    modifiedDate: Date = undefined,
    customPayload: string = '',
    isDeleted: boolean = true,
    projectId: string
  ): MEPEstimateDto => ({
    id,
    name: name || `name-${id}`,
    estimatorName,
    createdDate,
    modifiedDate,
    customPayload,
    isDeleted,
    projectId
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = estimatesReducer(undefined, action);
      expect(result).toBe(initialEstimatesState);
    });
  });

  describe('Should check each actions', () => {
    it('should check load, add, update, delete, clear and all error', () => {
      //load
      const estimates = [createEstimate('1', 'test', 'ABC', new Date(), new Date(), 'something', false, '1'), createEstimate('2', 'test 1', 'XYZ', new Date(), new Date(), 'something', false, '2')];
      const loadAction = new EstimatesLoaded(estimates);
      const loadResult: EcuiEstimatesState = estimatesReducer(initialEstimatesState, loadAction);

      expect(loadResult.list).toBeDefined();
      expect(loadResult.loaded).toBe(true);
      expect(loadResult.list.length).toBe(2);

      //load error
      const loadErrorAction = new EstimatesLoadError({error: 'error'});
      const loadErrorResult: EcuiEstimatesState = estimatesReducer(loadResult, loadErrorAction);

      expect(loadErrorResult.error).toBeDefined();
      expect(loadErrorResult.error.type).toBe('load');
      expect(loadErrorResult.error.message).toBe('error');

      //create
      const createAction = new EstimateCreated(createEstimate('3', 'test 2', 'DEF', new Date(), new Date(), 'something', false, '3'));
      const createResult: EcuiEstimatesState = estimatesReducer(loadErrorResult, createAction);

      expect(createResult.createdEstimateId).toBe('3');
      expect(createResult.list.length).toBe(3);

      //create error 1
      const createErrorAction1 = new EstimateCreated(undefined);
      const createErrorResult1: EcuiEstimatesState = estimatesReducer(createResult, createErrorAction1);

      expect(createErrorResult1.error).toBeDefined();
      expect(createErrorResult1.error.type).toBe('create');
      expect(createErrorResult1.error.message).toBe('estimateAlreadyExists');

      //create error 2
      const createErrorAction2 = new CreateEstimateError({error: 'error'});
      const createErrorResult2: EcuiEstimatesState = estimatesReducer(createErrorResult1, createErrorAction2);

      expect(createErrorResult2.error).toBeDefined();
      expect(createErrorResult2.error.type).toBe('create');
      expect(createErrorResult2.error.message).toBe('error');

      //select
      const selectAction = new EstimateSelected(estimates[0]);
      const selectResult: EcuiEstimatesState = estimatesReducer(createErrorResult2, selectAction);

      expect(selectResult.selectedEstimate).toBeDefined();
      expect(selectResult.selectedEstimate.id).toBe('1');

      //select error
      const selectErrorAction = new SelectEstimateError({error: 'error'});
      const selectErrorResult: EcuiEstimatesState = estimatesReducer(selectResult, selectErrorAction);

      expect(selectErrorResult.error).toBeDefined();
      expect(selectErrorResult.error.type).toBe('select');
      expect(selectErrorResult.error.message).toBe('error');

      //update
      const updateEstimate = estimates[0];
      updateEstimate.name = 'code';
      const updateAction = new EstimateUpdated(updateEstimate);
      const updateResult: EcuiEstimatesState = estimatesReducer(selectErrorResult, updateAction);

      expect(updateResult.list[0].name).toBe('code');

      //update error
      const updateErrorAction = new UpdateEstimateError({error: 'error'});
      const updateErrorResult: EcuiEstimatesState = estimatesReducer(updateResult, updateErrorAction);

      expect(updateErrorResult.error).toBeDefined();
      expect(updateErrorResult.error.type).toBe('update');
      expect(updateErrorResult.error.message).toBe('error');

      //delete
      const deleteAction = new EstimateDeleted('2');
      const deleteResult: EcuiEstimatesState = estimatesReducer(updateErrorResult, deleteAction);

      expect(deleteResult.deletedEstimateId).toBeDefined();
      expect(deleteResult.deletedEstimateId).toBe('2');
      expect(deleteResult.list[1].isDeleted).toBe(true);

      //delete error
      const deleteErrorAction = new DeleteEstimateError({error: 'error'});
      const deleteErrorResult: EcuiEstimatesState = estimatesReducer(deleteResult, deleteErrorAction);

      expect(deleteErrorResult.error).toBeDefined();
      expect(deleteErrorResult.error.type).toBe('delete');
      expect(deleteErrorResult.error.message).toBe('error');

      //clear delete
      const clearDeleteAction = new ClearDeletedEstimate();
      const clearDeleteResult: EcuiEstimatesState = estimatesReducer(deleteErrorResult, clearDeleteAction);

      expect(clearDeleteResult.deletedEstimateId).toBeUndefined();

      //clear state
      const clearStateAction = new ClearEstimatesState();
      const clearStateResult: EcuiEstimatesState = estimatesReducer(clearDeleteResult, clearStateAction);

      expect(clearStateResult.createdEstimateId).toBeUndefined();
      expect(clearStateResult.error).toBeUndefined();
      expect(clearStateResult.selectedEstimate).toBeUndefined();
      expect(clearStateResult.loaded).toBe(false);
      expect(clearStateResult.list.length).toBe(0);
    })
  });
});
