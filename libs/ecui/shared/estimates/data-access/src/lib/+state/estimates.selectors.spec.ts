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
import { MEPEstimateDto } from '../models/dto/mep-estimate-dto';
import { EstimateError } from '../models/model';
import { estimatesQuery } from './estimates.selectors';

describe('estimatesQuery', () => {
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
        ],
        error: new EstimateError('add', 'error'),
        loaded: true,
        selectedEstimate: undefined,
        createdEstimateId: undefined,
        deletedEstimateId: undefined,
      },
    };
  });

  describe('getAllEstimates', () => {
    it('should return all estimates when loaded is true', () => {
      const results = estimatesQuery.getAllEstimates(storeState);

      expect(results.length).toBe(2);
      expect(results[0].id).toBe('1');
      expect(results[0].name).toBe('test');
      expect(results[0].estimatorName).toBe('ABC');
      expect(results[0].projectId).toBe('1');
      expect(results[0].measurementSystem).toBe(MeasurementSystem.MetricScale);
      expect(results[0].isDeleted).toBeFalse();
      expect(results[1].id).toBe('2');
      expect(results[1].name).toBe('test 1');
      expect(results[1].estimatorName).toBe('XYZ');
      expect(results[1].projectId).toBe('2');
    });

    it('should return an empty array when loaded is false', () => {
      storeState = {
        estimates: {
          ...storeState.estimates,
          loaded: false,
        },
      };

      const results = estimatesQuery.getAllEstimates(storeState);

      expect(results.length).toBe(0);
    });
  });

  describe('getLoaded', () => {
    it("should return true when estimates are loaded", () => {
      const result = estimatesQuery.getLoaded(storeState);

      expect(result).toBeTrue();
    });

    it("should return false when estimates are not loaded", () => {
      storeState = { estimates: { ...storeState.estimates, loaded: false } };

      const result = estimatesQuery.getLoaded(storeState);

      expect(result).toBeFalse();
    });
  });

  describe('getError', () => {
    it("should return the error with its type and message when an error exists", () => {
      const result = estimatesQuery.getError(storeState);

      expect(result.type).toBe('add');
      expect(result.message).toBe('error');
    });

    it("should return undefined when there is no error", () => {
      storeState = { estimates: { ...storeState.estimates, error: undefined } };

      const result = estimatesQuery.getError(storeState);

      expect(result).toBeUndefined();
    });
  });

  describe('getCreatedEstimateId', () => {
    it("should return undefined when no estimate has been created", () => {
      const result = estimatesQuery.getCreatedEstimateId(storeState);

      expect(result).toBeUndefined();
    });

    it("should return the created estimate id when an estimate was created", () => {
      storeState = {
        estimates: {
          ...storeState.estimates,
          createdEstimateId: '1',
        },
      };

      const result = estimatesQuery.getCreatedEstimateId(storeState);

      expect(result).toBe('1');
    });
  });

  describe('getSelectedEstimate', () => {
    it("should return undefined when no estimate is selected", () => {
      const result = estimatesQuery.getSelectedEstimate(storeState);

      expect(result).toBeUndefined();
    });

    it("should return the selected estimate when one is set", () => {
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
        '',
        1,
        []
      );
      storeState = {
        estimates: {
          ...storeState.estimates,
          selectedEstimate: estimate,
        },
      };

      const result = estimatesQuery.getSelectedEstimate(storeState);

      expect(result).toBe(estimate);
      expect(result.id).toBe('1');
      expect(result.name).toBe('test 2');
      expect(result.estimatorName).toBe('DEF');
    });
  });

  describe('getDeletedEstimateId', () => {
    it("should return undefined when no estimate has been deleted", () => {
      const result = estimatesQuery.getDeletedEstimateId(storeState);

      expect(result).toBeUndefined();
    });

    it("should return the deleted estimate id when an estimate was deleted", () => {
      storeState = {
        estimates: {
          ...storeState.estimates,
          deletedEstimateId: '1',
        },
      };

      const result = estimatesQuery.getDeletedEstimateId(storeState);

      expect(result).toBe('1');
    });
  });

  describe('getSelectedId', () => {
    it('should return undefined when no estimate id is selected', () => {
      const result = estimatesQuery.getSelectedId(storeState);

      expect(result).toBeUndefined();
    });

    it('should return the selected estimate id when one is set', () => {
      storeState = {
        estimates: {
          ...storeState.estimates,
          selectedId: '1',
        },
      };

      const result = estimatesQuery.getSelectedId(storeState);

      expect(result).toBe('1');
    });
  });

  describe('getUpdated', () => {
    it('should return undefined when updated is not set', () => {
      const result = estimatesQuery.getUpdated(storeState);

      expect(result).toBeUndefined();
    });

    it('should return the updated value when it is set', () => {
      storeState = {
        estimates: {
          ...storeState.estimates,
          updated: true,
        },
      };

      const result = estimatesQuery.getUpdated(storeState);

      expect(result).toBeTrue();
    });
  });

  describe('getSelectedEstimateMeasurementSystem', () => {
    it('should return undefined when the selected id does not match any estimate', () => {
      storeState.estimates.selectedId = 'PRODUCT-DDD';

      const result = estimatesQuery.getSelectedEstimateMeasurementSystem(storeState);

      expect(result).toBeUndefined();
    });

    it('should return undefined when no estimate is selected', () => {
      const result = estimatesQuery.getSelectedEstimateMeasurementSystem(storeState);

      expect(result).toBeUndefined();
    });

    it('should return the MeasurementSystem of the selected estimate when it matches an existing estimate', () => {
      storeState = {
        estimates: {
          ...storeState.estimates,
          selectedId: '1',
        },
      };

      const result = estimatesQuery.getSelectedEstimateMeasurementSystem(storeState);

      expect(result).toBe(MeasurementSystem.MetricScale);
    });

    it('should return undefined when selected id matches an estimate with no measurement system set', () => {
      storeState = {
        estimates: {
          ...storeState.estimates,
          selectedId: '2',
        },
      };

      const result = estimatesQuery.getSelectedEstimateMeasurementSystem(storeState);

      expect(result).toBeNull();
    });
  });

  describe('getCanvasTabOpening', () => {
    it('should return true when canvas tab is opening', () => {
      storeState = {
        estimates: {
          ...storeState.estimates,
          isCanvasTabOpening: true,
        },
      };

      const result = estimatesQuery.getCanvasTabOpening(storeState);

      expect(result).toBeTrue();
    });

    it('should return false when canvas tab is not opening', () => {
      storeState = {
        estimates: {
          ...storeState.estimates,
          isCanvasTabOpening: false,
        },
      };

      const result = estimatesQuery.getCanvasTabOpening(storeState);

      expect(result).toBeFalse();
    });

    it('should return undefined when canvas tab opening state is not set', () => {
      const result = estimatesQuery.getCanvasTabOpening(storeState);

      expect(result).toBeUndefined();
    });
  });
});
