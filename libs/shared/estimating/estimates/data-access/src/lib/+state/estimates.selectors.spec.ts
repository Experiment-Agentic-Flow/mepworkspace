import {
  Estimate,
  MeasurementSystem,
  DRAFT,
  LaborUnits,
  EstimateInfo,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';
import { estimatesQuery } from './estimates.selectors';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesState } from './estimates.reducer';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';

describe('Estimates Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getEstimatesId = (it) => it['id'];

  let storeState: { estimates: EstimatesState };

  beforeEach(() => {

    const createEstimatesInfo = (id: string, name: string): EstimateInfo => ({
      id,
      name: name || `name-${id}`,
      status: DRAFT,
      industry: DiscriminatorIndustry.Mechanical,
    });

    storeState = {
      estimates: {
        allEstimatesInfo: [createEstimatesInfo('PRODUCT-AAA', 'name'), createEstimatesInfo('PRODUCT-BBB', 'name')],
        selectedEstimate: { id: 'PRODUCT-AAA', name: 'name' },
        error: ERROR_MSG,
        loaded: true,
        selectedEstimateLoaded: true,
        selectedPhysicalDrawingId: 'drawing2',
        estimatesNavigationList: {
          estimate1: 'estimate1-id',
          estimate2: 'estimate2-id',
        } as { [estimateId: string]: string },
        isSpinnerVisible: false,
        isActionResultSuccessfull: false,
        selectedSubJob: { id: '1' },
        nextEstimate: { id: '2' },
      } as EstimatesState,
    };
  });

  describe('Estimates Selectors', () => {
    it('getEstimatesInfo() should return the list of Estimates', () => {
      const results = estimatesQuery.getEstimatesInfo(storeState);
      const selId = getEstimatesId(results[1]);

      expect(results.length).toBe(2);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getEstimatesInfo() should return empty array if loaded is false ', () => {
      storeState.estimates.loaded = false;
      const results = estimatesQuery.getEstimatesInfo(storeState);
      expect(results).toEqual([]);

    });

    it('getSelectedPhysicalDrawing() should return the selected physical drawing', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-BBB',
        name: 'name',
        physicalDrawings: [{ id: 'drawing2', name: 'name-drawing2' }]
      } as Estimate;

      storeState.estimates.selectedPhysicalDrawingId = 'drawing2';
      const result = estimatesQuery.getSelectedPhysicalDrawing(storeState);
      expect(result).toEqual(<PhysicalDrawing>{ id: 'drawing2', name: 'name-drawing2' });
    });

    it('getSelectedPhysicalDrawing() should return undefined if selectedPhysicalDrawingId is not present in physicalDrawings', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-BBB',
        name: 'name'
        , physicalDrawings: [{ id: 'drawing2', name: 'name-drawing2' }]
      } as Estimate;
      storeState.estimates.selectedPhysicalDrawingId = 'drawing3';
      const result = estimatesQuery.getSelectedPhysicalDrawing(storeState);
      expect(result).toBeUndefined();
    });

    it('getSelectedPhysicalDrawingId() should return the selected physical drawing id', () => {
      const result = estimatesQuery.getSelectedPhysicalDrawingId(storeState);
      expect(result).toEqual('drawing2');
    });

    it('getSelectedEstimate() should return the selected estimate', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name'
      } as Estimate;

      const result = estimatesQuery.getSelectedEstimate(storeState);
      expect(result).not.toBe(null);
      expect(result.name).toBe('name');
      expect(result.id).toBe('PRODUCT-AAA');

    });

    describe('getSelectedEstimateProjectId', () => {
      it('should return the selected estimate project id', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-AAA',
          name: 'name',
          projectId: 'project-id'
        } as Estimate;
        const result = estimatesQuery.getSelectedEstimateProjectId(storeState);

        expect(result).toBe('project-id');
      });

      it('should return NO_PROJECT if the selected estimate project id is NO_PROJECT', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-AAA',
          name: 'name',
          projectId: NO_PROJECT
        } as Estimate;
        const result = estimatesQuery.getSelectedEstimateProjectId(storeState);

        expect(result).toBe(NO_PROJECT);
      });

      it('should return NO_PROJECT if the selected estimate project id is undefined', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-AAA',
          name: 'name',
          projectId: undefined
        } as Estimate;
        const result = estimatesQuery.getSelectedEstimateProjectId(storeState);

        expect(result).toBe(NO_PROJECT);
      });

      it('should return undefined if no estimate is selected', () => {
        storeState.estimates.selectedEstimate = undefined;
        const result = estimatesQuery.getSelectedEstimateProjectId(storeState);

        expect(result).toBe(undefined);
      });
    });

    describe('isEstimateLinkedToProject', () => {
      it('should return true if the selected estimate is linked to a project', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-AAA',
          name: 'name',
          projectId: 'projectId'
        } as Estimate;

        const result = estimatesQuery.isEstimateLinkedToProject(storeState);

        expect(result).toBe(true);
      });

      it('should return false if the selected estimate is not linked to a project', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-AAA',
          name: 'name',
          projectId: undefined
        } as Estimate;
        const result = estimatesQuery.isEstimateLinkedToProject(storeState);

        expect(result).toBe(false);
      });

      it('should return false if the selected estimate is NO_PROJECT', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-AAA',
          name: 'name',
          projectId: NO_PROJECT
        } as Estimate;
        const result = estimatesQuery.isEstimateLinkedToProject(storeState);

        expect(result).toBe(false);
      });

      it('should return false if no estimate is selected', () => {
        storeState.estimates.selectedEstimate = undefined;
        const result = estimatesQuery.isEstimateLinkedToProject(storeState);

        expect(result).toBe(false);
      });
    });

    it('getSelectedEstimatePhysicalDrawings should return the physical drawings of the selected estimate', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: [
          { id: 'drawing1', name: 'name-drawing1' },
          { id: 'drawing2', name: 'name-drawing2' },
        ]
      } as Estimate;

      const result = estimatesQuery.getSelectedEstimatePhysicalDrawings(storeState);
      expect(result).toEqual(<PhysicalDrawing[]>[
        { id: 'drawing1', name: 'name-drawing1' },
        { id: 'drawing2', name: 'name-drawing2' },
      ]);
    });

    it('getSelectedEstimatePhysicalDrawings should return empty array if no physical drawings', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: null
      } as Estimate;
      const result = estimatesQuery.getSelectedEstimatePhysicalDrawings(storeState);

      expect(result).toEqual([]);
    });

    it('getSelectedEstimatePhysicalDrawings should return empty array if selected estimate is not defined', () => {
      storeState.estimates.selectedEstimate = undefined;
      const result = estimatesQuery.getSelectedEstimatePhysicalDrawings(storeState);

      expect(result).toEqual([]);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = estimatesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getSelectedEstimateLoaded() should return the current 'selectedEstimateLoaded' status", () => {
      const result = estimatesQuery.getSelectedEstimateLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = estimatesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    describe('getCurrency() ', () => {
      it('should return the currency of the selected estimate', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-AAA',
          name: 'name',
          projectId: 'projectId',
          physicalDrawings: null,
          currency: Currency.USD
        } as Estimate;
        const results = estimatesQuery.getCurrency(storeState);

        expect(results).toBe(Currency.USD);
      });

      it('should return undefined if isLoaded is false', () => {
        storeState.estimates.loaded = false;
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-AAA',
          name: 'name',
          projectId: 'projectId',
          physicalDrawings: null,
          currency: Currency.USD
        } as Estimate;
        const results = estimatesQuery.getCurrency(storeState);

        expect(results).toBeUndefined();
      });

      it('should return undefined if isLoaded is true but the estimate is null', () => {
        storeState.estimates.selectedEstimate = null;
        storeState.estimates.loaded = true;
        const results = estimatesQuery.getCurrency(storeState);

        expect(results).toBe(undefined);
      });
    });

    it('getCurrentStatus() should return the currentStatus', () => {
      const currentStatus = estimatesQuery.getCurrentStatus(storeState);
      const result = currentStatus('PRODUCT-AAA');
      expect(result).toEqual(DRAFT);
    });

    it('getCurrentStatus() should return empty string in case the estimate is not found', () => {
      const currentStatus = estimatesQuery.getCurrentStatus(storeState);
      const result = currentStatus('id112');
      expect(result).toEqual('');
    });

    it('getCurrentLaborUnits should return labor units', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: null,
        laborUnits: LaborUnits.TrimbleLabor
      } as Estimate;
      const result = estimatesQuery.getCurrentLaborUnits(storeState);
      expect(result).toBe(LaborUnits.TrimbleLabor);
    });

    it('getCurrentLaborUnits should return undefined if target is false', () => {
      storeState.estimates.selectedEstimate = undefined;

      const result = estimatesQuery.getCurrentLaborUnits(storeState);
      expect(result).toBeUndefined();
    });

    it('getRegion() should return the region of the selected estimate', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: null,
        region: "US"
      } as Estimate;
      const region = estimatesQuery.getRegion(storeState);
      expect(region).toEqual('US');
    });

    it('getRegion() should return null when estimates list is not loaded', () => {
      storeState.estimates.loaded = false;
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: null,
        region: "US"
      } as Estimate;
      const region = estimatesQuery.getRegion(storeState);
      expect(region).toBeNull();
    });

    it('getRegion() should return null if the estimate is not loaded', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: null,
        region: "US"
      } as Estimate;
      storeState.estimates.loaded = false;
      const region = estimatesQuery.getRegion(storeState);
      expect(region).toBeNull();
    });

    it('getIndustry() should return the industry of the selected estimate', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: null,
        industry: "Mechanical"
      } as Estimate;
      const industry = estimatesQuery.getIndustry(storeState);
      expect(industry).toEqual('Mechanical');
    });

    it('getIndustry() should return null when estimates list is not loaded', () => {
      storeState.estimates.loaded = false;
      const industry = estimatesQuery.getIndustry(storeState);
      expect(industry).toBeNull();
    });

    it('getIndustry() should return null if the estimate is not loaded', () => {
      storeState.estimates.selectedEstimate = null;
      storeState.estimates.loaded = false;
      const industry = estimatesQuery.getIndustry(storeState);
      expect(industry).toBeNull();
    });

    it('getEstimateLaborChangeSaving() should return true when user change labor units in editing estimate', () => {
      storeState.estimates.estimateLaborChangeSaving = true;
      const result = estimatesQuery.getEstimateLaborChangeSaving(storeState);
      expect(result).toBeTruthy();
    });

    it('getSelectedEstimateMeasurementSystem() should return undefined if selectedEstimate is undefined', () => {
      storeState.estimates.selectedEstimate = undefined;

      const result = estimatesQuery.getSelectedEstimateMeasurementSystem(storeState);
      expect(result).toBeUndefined();
    });

    it('getSelectedEstimateMeasurementSystem() should return measurementSystem if selectedEstimate is set', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: null,
        measurementSystem: MeasurementSystem.MetricScale
      } as Estimate;
      const result = estimatesQuery.getSelectedEstimateMeasurementSystem(storeState);
      expect(result).toEqual(MeasurementSystem.MetricScale);
    });

    it('getSpinnerState() should return the current spinner state', () => {
      const result = estimatesQuery.getSpinnerState(storeState);

      expect(result).toBe(false);
    });

    it('getActionResultState() should return the action result status', () => {
      const result = estimatesQuery.getActionResultState(storeState);

      expect(result).toBe(false);
    });

    describe('getIsMetric()', () => {
      it('should return the true if selected estimate is metric scale', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-AAA',
          name: 'name',
          projectId: 'projectId',
          physicalDrawings: null,
          measurementSystem: MeasurementSystem.MetricScale
        } as Estimate;
        const result = estimatesQuery.getIsMetric(storeState);

        expect(result).toBeTruthy();
      });
      it('should return the false if selected estimate is not metric scale', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-AAA',
          name: 'name',
          projectId: 'projectId',
          physicalDrawings: null,
          measurementSystem: MeasurementSystem.UsScale
        } as Estimate;
        const result = estimatesQuery.getIsMetric(storeState);

        expect(result).toBeFalsy();
      });

      it('should return the false if selected estimate is  set', () => {
        storeState.estimates.selectedEstimate = null;
        const result = estimatesQuery.getIsMetric(storeState);

        expect(result).toBeFalsy();
      });
    });

    it('getSubJobs should return the sub jobs of the selected estimate', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: null,
        subJobs: [
          { id: 'subjobId 1', name: 'sub job 1' },
          { id: 'subjobId 2', name: 'sub job 2' },
        ]
      } as Estimate;

      const result = estimatesQuery.getSubJobs(storeState);
      expect(result).toEqual(<SubJob []>[
        { id: 'subjobId 1', name: 'sub job 1' },
        { id: 'subjobId 2', name: 'sub job 2' },
      ]);
    });

    it('getSubJobs should return empty array if no sub jobs', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: null,
        subJobs: undefined
      } as Estimate;

      const result = estimatesQuery.getSubJobs(storeState);

      expect(result).toEqual([]);
    });

    it('getSubJobs should return empty array if selected estimate is not defined', () => {
      storeState.estimates.selectedEstimate = undefined;
      const result = estimatesQuery.getSubJobs(storeState);

      expect(result).toEqual([]);
    });

    it('getSelectedSubJob() should return selected sub job', () => {
      const result = estimatesQuery.getSelectedSubJob(storeState);

      expect(result).toEqual(storeState.estimates.selectedSubJob);
    });

    it('getPendingUpdate() should return pending update', () => {
      const result = estimatesQuery.getPendingUpdate(storeState);

      expect(result).toEqual(storeState.estimates.pendingUpdate);
    });

    it('getNextSelectedEstimate() should return next selected estimate', () => {
      const result = estimatesQuery.getNextEstimate(storeState);

      expect(result).toEqual(storeState.estimates.nextEstimate);
    });

    it('getSelectedId should return id for selected estimate', () => {
      storeState.estimates.selectedEstimate = {
        id: 'PRODUCT-AAA',
        name: 'name',
        projectId: 'projectId',
        physicalDrawings: null,
        subJobs: undefined
      } as Estimate;

      const result = estimatesQuery.getSelectedId(storeState);

      expect(result).toEqual('PRODUCT-AAA');
    });

    it('getSelectedId should return undefined if selected estimate is not defined', () => {
      storeState.estimates.selectedEstimate = undefined;
      const result = estimatesQuery.getSelectedId(storeState);

      expect(result).toEqual(undefined);
    });
  });
});
