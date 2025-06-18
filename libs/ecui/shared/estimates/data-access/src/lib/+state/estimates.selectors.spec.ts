import { Region } from '@hcworkspace/data-models/estimate-models';
import { Currency } from '@hcworkspace/ecui/utils-common-model';
import {
  EstimateStatus,
  LaborUnits,
  MeasurementSystem,
  PhysicalDrawing,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { MEPEstimateDto } from '../models/dto/estimate';
import { EstimateError } from '../models/model';
import { estimatesQuery } from './estimates.selectors';

describe('Estimates Selectors', () => {
  let storeState;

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
    firstDrawingRotation?: number,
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
    firstDrawingRotation,
    firstDrawingThumbUri,
    version,
    subJobs,
  });

  beforeEach(() => {
    storeState = {
      estimates: {
        estimateList: [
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
            MeasurementSystem.MetricScale,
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
            1,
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
            1,
            '',
            1,
            []
          ),
        ],
        error: new EstimateError('add', 'error'),
        loaded: true,
        selectedEstimate: undefined,
        createdEstimateId: undefined,
        deletedEstimateId: undefined,
      },
    };
  });

  it('getAllEstimate() should return the list of Estimates', () => {
    let results = estimatesQuery.getAllEstimates(storeState);

    expect(results.length).toBe(2);

    storeState = {
      estimates: {
        ...storeState.estimates,
        loaded: false,
      },
    };
    results = estimatesQuery.getAllEstimates(storeState);

    expect(results.length).toBe(0);
  });

  it("getLoaded() should return the current 'loaded' status", () => {
    const result = estimatesQuery.getLoaded(storeState);

    expect(result).toBe(true);
  });

  it("getError() should return the current 'error' storeState", () => {
    const result = estimatesQuery.getError(storeState);

    expect(result.type).toBe('add');
    expect(result.message).toBe('error');
  });

  it("getCreatedEstimateId() should return the current 'error' storeState", () => {
    let result = estimatesQuery.getCreatedEstimateId(storeState);
    expect(result).toBeUndefined();

    storeState = {
      estimates: {
        ...storeState.estimates,
        createdEstimateId: '1',
      },
    };

    result = estimatesQuery.getCreatedEstimateId(storeState);
    expect(result).toBe('1');
  });

  it("getSelectedEstimate() should return the current 'error' storeState", () => {
    const estimate = createEstimate(
      '1',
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
      1,
      '',
      1,
      []
    );
    let result = estimatesQuery.getSelectedEstimate(storeState);
    expect(result).toBeUndefined();

    storeState = {
      estimates: {
        ...storeState.estimates,
        selectedEstimate: estimate,
      },
    };

    result = estimatesQuery.getSelectedEstimate(storeState);
    expect(result).toBe(estimate);
  });

  it("getDeletedEstimateId() should return the current 'error' storeState", () => {
    let result = estimatesQuery.getDeletedEstimateId(storeState);
    expect(result).toBeUndefined();

    storeState = {
      estimates: {
        ...storeState.estimates,
        deletedEstimateId: '1',
      },
    };

    result = estimatesQuery.getDeletedEstimateId(storeState);
    expect(result).toBe('1');
  });

  it('getSelectedId() should return the current selectedId storeState', () => {
    let result = estimatesQuery.getSelectedId(storeState);
    expect(result).toBeUndefined();

    storeState = {
      estimates: {
        ...storeState.estimates,
        selectedId: '1',
      },
    };

    result = estimatesQuery.getSelectedId(storeState);
    expect(result).toBe('1');
  });

  it('getSelectedEstimateMeasurementSystem() should return undefined if target is false', () => {
    storeState.estimates.selectedId = 'PRODUCT-DDD';
    const result = estimatesQuery.getSelectedEstimateMeasurementSystem(storeState);
    expect(result).toBeUndefined();
  });

  it('getSelectedEstimateMeasurementSystem() should return the MeasurementSystem if target is true', () => {
    storeState = {
      estimates: {
        ...storeState.estimates,
        selectedId: '1',
      },
    };
    const result = estimatesQuery.getSelectedEstimateMeasurementSystem(storeState);
    expect(result).toBe(MeasurementSystem.MetricScale);
  });

  it('getCanvasTabOpening() should return the current canvas tab opening status from storeState', () => {
    storeState = {
      estimates: {
        ...storeState.estimates,
        isCanvasTabOpening: true,
      },
    };

    const result = estimatesQuery.getCanvasTabOpening(storeState);
    expect(result).toBeTruthy();
  });
});
