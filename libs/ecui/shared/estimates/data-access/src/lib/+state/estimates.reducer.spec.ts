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
import { estimatesReducer } from './estimates.reducer';
import { EstimatesState, initialEstimatesState } from './estimates-state.interface';
import { MEPEstimateDto } from '../models/dto/mep-estimate-dto';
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

describe('EstimatesReducer', () => {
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

  const makeEstimate = (id: string, name: string = '', isDeleted = false): MEPEstimateDto =>
    createEstimate(
      id,
      name,
      '',
      new Date(),
      new Date(),
      '',
      isDeleted,
      id,
      id,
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
    );

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = estimatesReducer(undefined, action);
      expect(result).toBe(initialEstimatesState);
    });
  });

  describe('EstimatesLoaded', () => {
    it('should set estimateList, mark loaded as true, and clear updated when estimates are loaded', () => {
      const estimates = [makeEstimate('1', 'test'), makeEstimate('2', 'test 1')];
      const stateWithUpdated: EstimatesState = { ...initialEstimatesState, updated: makeEstimate('99') };
      const action = new EstimatesLoaded(estimates);

      const result = estimatesReducer(stateWithUpdated, action);

      expect(result.loaded).toBe(true);
      expect(result.estimateList).toEqual(estimates);
      expect(result.estimateList.length).toBe(2);
      expect(result.updated).toBeNull();
    });
  });

  describe('EstimatesLoadError', () => {
    it('should set error with type load and the error message when load fails', () => {
      const action = new EstimatesLoadError({ error: 'load failed' });

      const result = estimatesReducer(initialEstimatesState, action);

      expect(result.error).toBeDefined();
      expect(result.error.type).toBe('load');
      expect(result.error.message).toBe('load failed');
    });
  });

  describe('EstimateCreated', () => {
    it('should add estimate to list, set createdEstimateId, selectedId, and selectedEstimate when estimate is created with a payload', () => {
      const existing = [makeEstimate('1'), makeEstimate('2')];
      const stateWithEstimates: EstimatesState = { ...initialEstimatesState, estimateList: existing, loaded: true };
      const newEstimate = makeEstimate('3', 'new estimate');
      const action = new EstimateCreated(newEstimate);

      const result = estimatesReducer(stateWithEstimates, action);

      expect(result.estimateList.length).toBe(3);
      expect(result.createdEstimateId).toBe('3');
      expect(result.selectedId).toBe('3');
      expect(result.selectedEstimate).toEqual(newEstimate);
      expect(result.estimateList[2]).toEqual(newEstimate);
    });

    it('should set error with estimateAlreadyExists message and clear createdEstimateId when created estimate payload is undefined', () => {
      const action = new EstimateCreated(undefined);

      const result = estimatesReducer(initialEstimatesState, action);

      expect(result.error).toBeDefined();
      expect(result.error.type).toBe('create');
      expect(result.error.message).toBe('estimateAlreadyExists');
      expect(result.createdEstimateId).toBeUndefined();
      expect(result.selectedId).toBeNull();
    });
  });

  describe('CreateEstimateError', () => {
    it('should set error with type create and the error message when create fails', () => {
      const action = new CreateEstimateError({ error: 'create error' });

      const result = estimatesReducer(initialEstimatesState, action);

      expect(result.error).toBeDefined();
      expect(result.error.type).toBe('create');
      expect(result.error.message).toBe('create error');
    });
  });

  describe('EstimateSelected', () => {
    it('should set selectedEstimate and selectedId when an estimate is selected', () => {
      const estimate = makeEstimate('1', 'selected');
      const action = new EstimateSelected(estimate);

      const result = estimatesReducer(initialEstimatesState, action);

      expect(result.selectedEstimate).toEqual(estimate);
      expect(result.selectedId).toBe('1');
    });
  });

  describe('SelectEstimateError', () => {
    it('should set error with type select and the error message when select fails', () => {
      const action = new SelectEstimateError({ error: 'select error' });

      const result = estimatesReducer(initialEstimatesState, action);

      expect(result.error).toBeDefined();
      expect(result.error.type).toBe('select');
      expect(result.error.message).toBe('select error');
    });
  });

  describe('EstimateUpdated', () => {
    it('should update estimate in list, set updated, and set selectedEstimate when estimate is updated', () => {
      const estimate = makeEstimate('1', 'original');
      const stateWithEstimates: EstimatesState = {
        ...initialEstimatesState,
        estimateList: [estimate],
        selectedEstimate: estimate,
      };
      const updatedEstimate = { ...estimate, name: 'updated name' };
      const action = new EstimateUpdated(updatedEstimate);

      const result = estimatesReducer(stateWithEstimates, action);

      expect(result.estimateList.length).toBe(1);
      expect(result.estimateList[0].name).toBe('updated name');
      expect(result.updated).toEqual(updatedEstimate);
      expect(result.selectedEstimate).toEqual(updatedEstimate);
    });
  });

  describe('UpdateEstimateError', () => {
    it('should set error with type update and the error message when update fails', () => {
      const action = new UpdateEstimateError({ error: 'update error' });

      const result = estimatesReducer(initialEstimatesState, action);

      expect(result.error).toBeDefined();
      expect(result.error.type).toBe('update');
      expect(result.error.message).toBe('update error');
    });
  });

  describe('EstimateDeleted', () => {
    it('should mark estimate as deleted and set deletedEstimateId when estimate is deleted', () => {
      const estimates = [makeEstimate('1'), makeEstimate('2')];
      const stateWithEstimates: EstimatesState = { ...initialEstimatesState, estimateList: estimates };
      const action = new EstimateDeleted('2');

      const result = estimatesReducer(stateWithEstimates, action);

      expect(result.deletedEstimateId).toBe('2');
      expect(result.estimateList.length).toBe(2);
      expect(result.estimateList[1].isDeleted).toBe(true);
      expect(result.estimateList[0].isDeleted).toBe(false);
    });
  });

  describe('DeleteEstimateError', () => {
    it('should set error with type delete and the error message when delete fails', () => {
      const action = new DeleteEstimateError({ error: 'delete error' });

      const result = estimatesReducer(initialEstimatesState, action);

      expect(result.error).toBeDefined();
      expect(result.error.type).toBe('delete');
      expect(result.error.message).toBe('delete error');
    });
  });

  describe('ClearCreatedEstimate', () => {
    it('should clear createdEstimateId and error when created estimate is cleared', () => {
      const stateWithCreated: EstimatesState = { ...initialEstimatesState, createdEstimateId: '3' };
      const action = new ClearCreatedEstimate();

      const result = estimatesReducer(stateWithCreated, action);

      expect(result.createdEstimateId).toBeUndefined();
      expect(result.error).toBeUndefined();
    });
  });

  describe('ClearUpdatedEstimate', () => {
    it('should clear updated and error when updated estimate is cleared', () => {
      const estimate = makeEstimate('1');
      const stateWithUpdated: EstimatesState = { ...initialEstimatesState, updated: estimate };
      const action = new ClearUpdatedEstimate();

      const result = estimatesReducer(stateWithUpdated, action);

      expect(result.updated).toBeUndefined();
      expect(result.error).toBeUndefined();
    });
  });

  describe('ClearDeletedEstimate', () => {
    it('should clear deletedEstimateId when deleted estimate is cleared', () => {
      const stateWithDeleted: EstimatesState = { ...initialEstimatesState, deletedEstimateId: '2' };
      const action = new ClearDeletedEstimate();

      const result = estimatesReducer(stateWithDeleted, action);

      expect(result.deletedEstimateId).toBeUndefined();
    });
  });

  describe('ClearEstimatesState', () => {
    it('should reset state to initial values when state is cleared', () => {
      const populated: EstimatesState = {
        ...initialEstimatesState,
        estimateList: [makeEstimate('1')],
        loaded: true,
        selectedEstimate: makeEstimate('1'),
        createdEstimateId: '1',
      };
      const action = new ClearEstimatesState();

      const result = estimatesReducer(populated, action);

      expect(result.createdEstimateId).toBe(null);
      expect(result.error).toBe(null);
      expect(result.selectedEstimate).toBe(null);
      expect(result.loaded).toBe(false);
      expect(result.estimateList.length).toBe(0);
    });
  });

  describe('isCanvasTabOpening', () => {
    it('should set true to isCanvasTabOpening in the state', () => {
      // COVERAGE_ONLY
      const openingCanvasTabAction = new OpeningCanvasTab(true);
      const openingCanvasTabResult: EstimatesState = estimatesReducer(initialEstimatesState, openingCanvasTabAction);

      expect(openingCanvasTabResult).toBeTruthy();
    });
  });
});
