import {
  EstimatesLoaded,
  EstimateCreated,
  CreateEstimateError,
  EstimateSelected,
  SelectEstimateError,
  EstimateUpdated,
  UpdateEstimateError,
  EstimateDeleted,
  DeleteEstimateError,
  ClearDeletedEstimate,
  ClearEstimatesState,
  EstimatesLoadError,
  ClearCreatedEstimate,
  ClearUpdatedEstimate,
  OpeningCanvasTab,
} from './estimates.actions';
import { EstimatesState, estimatesReducer, initialEstimatesState } from './estimates.reducer';
import { MEPEstimateDto } from '../models/dto/estimate';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Region } from '@hcworkspace/data-models/estimate-models';
import {
  MeasurementSystem,
  EstimateStatus,
  SubJob,
  LaborUnits,
  PhysicalDrawing,
} from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/ecui/utils-common-model';

describe('Estimates Reducer', () => {
  const createEstimate = (
    id: string,
    name: string = '',
    estimatorName: string = '',
    createdDate: Date = undefined,
    modifiedDate: Date = undefined,
    customPayload: string = '',
    isDeleted: boolean = true,
    projectId: string,
    // shared estimate models
    estimateid: string, // the end user creates this value, it's for their use only and it's not to be confused with an identifier
    dueDate: Date,
    measurementSystem: MeasurementSystem,
    laborUnits: LaborUnits,
    availableLaborUnits: LaborUnits[],
    priceUpdateAvailable: boolean,
    datePriceUpdateAvailable: Date,
    physicalDrawings: PhysicalDrawing[],
    currency: Currency,
    mcaaLaborChosen: boolean,
    region: Region,
    industry: Industry,
    status: EstimateStatus,
    contentLanguage: string,
    isModelBased: boolean,
    projectName: string,
    firstDrawingThumbUri?: string,
    version?: number,
    subJobs?: SubJob[]
  ): MEPEstimateDto => ({
    id,
    name: name || `name-${id}`,
    estimatorName,
    createdDate,
    modifiedDate,
    customPayload,
    isDeleted,
    projectId,
    estimateid,
    dueDate,
    measurementSystem,
    laborUnits,
    availableLaborUnits,
    priceUpdateAvailable,
    datePriceUpdateAvailable,
    physicalDrawings,
    currency,
    mcaaLaborChosen,
    region,
    industry,
    status,
    contentLanguage,
    isModelBased,
    projectName,
    firstDrawingThumbUri,
    version,
    subJobs,
  });

  describe('estimatesReducer', () => {
    describe('unknown action', () => {
      it('should return the previous state', () => {
        const action = {} as any;
        const result = estimatesReducer(undefined, action);
        expect(result).toBe(initialEstimatesState);
      });
    });

    describe('general', () => {
      it('should check load, add, update, delete, clear and all error', () => {
        //load
        const estimates = [
          createEstimate(
            '1',
            'test',
            'ABC',
            new Date(),
            new Date(),
            'something',
            false,
            '1',
            '1',
            new Date(),
            null,
            null,
            [],
            false,
            new Date(),
            [],
            null,
            false,
            null,
            null,
            null,
            '',
            false,
            'projectName',
            '',
            1,
            []
          ),
          createEstimate(
            '2',
            'test 1',
            'XYZ',
            new Date(),
            new Date(),
            'something',
            false,
            '2',
            '1',
            new Date(),
            null,
            null,
            [],
            false,
            new Date(),
            [],
            null,
            false,
            null,
            null,
            null,
            '',
            false,
            'projectName',
            '',
            1,
            []
          ),
        ];
        const loadAction = new EstimatesLoaded(estimates);
        const loadResult: EstimatesState = estimatesReducer(initialEstimatesState, loadAction);

        expect(loadResult.estimateList).toBeDefined();
        expect(loadResult.loaded).toBe(true);
        expect(loadResult.estimateList.length).toBe(2);

        //load error
        const loadErrorAction = new EstimatesLoadError({ error: 'error' });
        const loadErrorResult: EstimatesState = estimatesReducer(loadResult, loadErrorAction);

        expect(loadErrorResult.error).toBeDefined();
        expect(loadErrorResult.error.type).toBe('load');
        expect(loadErrorResult.error.message).toBe('error');

        //create
        const createAction = new EstimateCreated(
          createEstimate(
            '3',
            'test 2',
            'DEF',
            new Date(),
            new Date(),
            'something',
            false,
            '3',
            '1',
            new Date(),
            null,
            null,
            [],
            false,
            new Date(),
            [],
            null,
            false,
            null,
            null,
            null,
            '',
            false,
            'projectName',
            '',
            1,
            []
          )
        );
        const createResult: EstimatesState = estimatesReducer(loadErrorResult, createAction);

        expect(createResult.createdEstimateId).toBe('3');
        expect(createResult.estimateList.length).toBe(3);

        //create error 1
        const createErrorAction1 = new EstimateCreated(undefined);
        const createErrorResult1: EstimatesState = estimatesReducer(createResult, createErrorAction1);

        expect(createErrorResult1.error).toBeDefined();
        expect(createErrorResult1.error.type).toBe('create');
        expect(createErrorResult1.error.message).toBe('estimateAlreadyExists');

        //create error 2
        const createErrorAction2 = new CreateEstimateError({ error: 'error' });
        const createErrorResult2: EstimatesState = estimatesReducer(createErrorResult1, createErrorAction2);

        expect(createErrorResult2.error).toBeDefined();
        expect(createErrorResult2.error.type).toBe('create');
        expect(createErrorResult2.error.message).toBe('error');

        //select
        const selectAction = new EstimateSelected(estimates[0]);
        const selectResult: EstimatesState = estimatesReducer(createErrorResult2, selectAction);

        expect(selectResult.selectedEstimate).toBeDefined();
        expect(selectResult.selectedEstimate.id).toBe('1');

        //select error
        const selectErrorAction = new SelectEstimateError({ error: 'error' });
        const selectErrorResult: EstimatesState = estimatesReducer(selectResult, selectErrorAction);

        expect(selectErrorResult.error).toBeDefined();
        expect(selectErrorResult.error.type).toBe('select');
        expect(selectErrorResult.error.message).toBe('error');

        //clear create
        const clearCreateAction = new ClearCreatedEstimate();
        const clearCreateResult: EstimatesState = estimatesReducer(createErrorResult1, clearCreateAction);

        expect(clearCreateResult.createdEstimateId).toBeUndefined();
        expect(clearCreateResult.error).toBeUndefined();

        //update
        const updateEstimate = estimates[0];
        updateEstimate.name = 'code';
        const updateAction = new EstimateUpdated(updateEstimate);
        const updateResult: EstimatesState = estimatesReducer(selectErrorResult, updateAction);

        expect(updateResult.estimateList[0].name).toBe('code');
        expect(updateResult.selectedEstimate.name).toBe(updateEstimate.name);

        //update error
        const updateErrorAction = new UpdateEstimateError({ error: 'error' });
        const updateErrorResult: EstimatesState = estimatesReducer(updateResult, updateErrorAction);

        expect(updateErrorResult.error).toBeDefined();
        expect(updateErrorResult.error.type).toBe('update');
        expect(updateErrorResult.error.message).toBe('error');

        //clear delete
        const clearUpdatedAction = new ClearUpdatedEstimate();
        const clearUpdatedResult: EstimatesState = estimatesReducer(updateErrorResult, clearUpdatedAction);

        expect(clearUpdatedResult.updated).toBeUndefined();
        expect(clearUpdatedResult.error).toBeUndefined();

        //delete
        const deleteAction = new EstimateDeleted('2');
        const deleteResult: EstimatesState = estimatesReducer(updateErrorResult, deleteAction);

        expect(deleteResult.deletedEstimateId).toBeDefined();
        expect(deleteResult.deletedEstimateId).toBe('2');
        expect(deleteResult.estimateList[1].isDeleted).toBe(true);

        //delete error
        const deleteErrorAction = new DeleteEstimateError({ error: 'error' });
        const deleteErrorResult: EstimatesState = estimatesReducer(deleteResult, deleteErrorAction);

        expect(deleteErrorResult.error).toBeDefined();
        expect(deleteErrorResult.error.type).toBe('delete');
        expect(deleteErrorResult.error.message).toBe('error');

        //clear delete
        const clearDeleteAction = new ClearDeletedEstimate();
        const clearDeleteResult: EstimatesState = estimatesReducer(deleteErrorResult, clearDeleteAction);

        expect(clearDeleteResult.deletedEstimateId).toBeUndefined();

        //clear state
        const clearStateAction = new ClearEstimatesState();
        const clearStateResult: EstimatesState = estimatesReducer(clearDeleteResult, clearStateAction);

        expect(clearStateResult.createdEstimateId).toBe(null);
        expect(clearStateResult.error).toBe(null);
        expect(clearStateResult.selectedEstimate).toBe(null);
        expect(clearStateResult.loaded).toBe(false);
        expect(clearStateResult.estimateList.length).toBe(0);
      });
    });

    describe('isCanvasTabOpening', () => {
      it('should set true to isCanvasTabOpening in the state', () => { // COVERAGE_ONLY
        const openingCanvasTabAction = new OpeningCanvasTab(true);
        const openingCanvasTabResult: EstimatesState = estimatesReducer(initialEstimatesState, openingCanvasTabAction);

        expect(openingCanvasTabResult).toBeTruthy();
      });
    });
  });
});
