import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { HcuiEstimate, ManageEstimatePageFrom, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { DRAFT, LaborUnits, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { hcuiEstimatesQuery } from './estimates.selectors';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';

describe('Hcui Estimates Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const createEstimates = (
    id: string,
    name: string,
    isDeleted: boolean,
    measurementSystem: MeasurementSystem,
    projectId: string,
    estimateid: string,
    estimatorName: string,
    dueDate: Date,
    isPricingLoaded: boolean = undefined,
    workBreakdownTreeList: WorkBreakdownTree[] = [],
    physicalDrawings: PhysicalDrawing[] = [],
    isModelBased: boolean = true
  ): HcuiEstimate => ({
    id,
    name: name || `name-${id}`,
    isDeleted: isDeleted,
    measurementSystem: measurementSystem,
    projectId: projectId,
    estimateid: estimateid,
    estimatorName: estimatorName,
    dueDate: dueDate,
    createdDate: null,
    laborUnits: LaborUnits.TrimbleLabor,
    availableLaborUnits: [],
    priceUpdateAvailable: null,
    datePriceUpdateAvailable: null,
    physicalDrawings: physicalDrawings,
    currency: Currency.USD,
    mcaaLaborChosen: false,
    region: 'US',
    industry: DiscriminatorIndustry.Mechanical,
    status: DRAFT,
    contentLanguage: 'en',
    workBreakdownTreeList: workBreakdownTreeList,
    isModelBased: isModelBased,
  });

  let storeState;

  beforeEach(() => {
    storeState = {
      estimates: {
        loadedEstimates: [
          createEstimates(
            'PRODUCT-AAA',
            'name',
            false,
            MeasurementSystem.MetricScale,
            'projectId',
            'estimateid',
            'estimatorname',
            new Date(),
            true
          ),
          createEstimates(
            'PRODUCT-BBB',
            'name',
            false,
            MeasurementSystem.UsScale,
            'projectId',
            'estimateid',
            'estimatorname',
            new Date(),
            false,
            [<WorkBreakdownTree>{ id: 'treeId', name: 'WorkBreakdown', color: 'red' }],
            <any>[
              { id: 'drawing1', name: 'name-drawing1' },
              { id: 'drawing2', name: 'name-drawing2' },
            ]
          ),
          createEstimates(
            'PRODUCT-CCC',
            'name',
            false,
            MeasurementSystem.UsScale,
            'projectId',
            'estimateid',
            'estimatorname',
            new Date()
          ),
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true,
        selectedEstimateLoaded: true,
        selectedPhysicalDrawingId: 'drawing2',
        estimatesNavigationList: {
          estimate1: 'estimate1-id',
          estimate2: 'estimate2-id',
        },
        successOnEstimateTransfer: true,
        errorOnEstimateTransfer: false,
        isSpinnerVisible: false,
        isActionResultSuccessfull: false,
        estimatesForProjectStatus: DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess,
        pendingEstimate: null,
        pendingEstimateMode: null,
        hasEstimatesWithoutProject: false,
        managedEstimate: null
      },
    };
  });

  describe('Estimates Selectors', () => {
    it('getEstimatesForProjectStatus() should return the action estimates for project status', () => {
      const result = hcuiEstimatesQuery.getEstimatesForProjectStatus(storeState);

      expect(result).toBe(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess);
    });

    describe('getHasEstimatesWithoutAProject()', () => {
      it('should return the current status of hasEstimatesWithoutProject', () => {
        const result = hcuiEstimatesQuery.getHasEstimatesWithoutAProject(storeState);

        expect(result).toBeFalse();
      });
    });

    describe('getWbsTreeList()', () => {
      it('should return the list of wbs tree, for each estimate', () => {
        storeState.estimates.selectedId = 'PRODUCT-BBB';
        const result = hcuiEstimatesQuery.getWbsTreeList(storeState);

        expect(result).toEqual([
          <WorkBreakdownTree>{
            color: 'red',
            id: 'treeId',
            name: 'WorkBreakdown',
          },
        ]);
      });

      it('should return an empty list if the estimate is not loaded', () => {
        const updatedState = {
          estimates: {
            loaded: false,
          },
        };

        const result = hcuiEstimatesQuery.getWbsTreeList(updatedState);
        expect(result).toEqual([]);
      });
    });

    describe('getPendingEstimate()', () => {
      it('should return the pending estimate', () => {
        storeState.estimates.pendingEstimate = { id: 'test' };
        const result = hcuiEstimatesQuery.getPendingEstimate(storeState);

        expect(result).toEqual(<any>{ id: 'test' });
      });
    });

    describe('getPendingEstimateMode()', () => {
      it('should return the pending estimate mode', () => {
        storeState.estimates.pendingEstimateMode = PendingEstimateMode.Create;
        const result = hcuiEstimatesQuery.getPendingEstimateMode(storeState);

        expect(result).toEqual(PendingEstimateMode.Create);
      });
    });

    it('should return the duplicateEstimateInformation from state', () => {
      const duplicateEstimateInformation = { success: true };
      storeState.estimates.duplicateEstimateInformation = duplicateEstimateInformation;
      const result = hcuiEstimatesQuery.getDuplicateEstimateInformation(storeState);

      expect(result).toEqual(duplicateEstimateInformation);
    });

    it('should return the estimate from state', () => {
      const estimate = { id: 'estimate-id' } as HcuiEstimate;
      storeState.estimates.managedEstimate = estimate;
      const result = hcuiEstimatesQuery.getManagedEstimate(storeState);

      expect(result).toEqual(estimate);
    });

    it('should return the managedEstimatePageFrom from state', () => {
      storeState.estimates.managedEstimatePageFrom = ManageEstimatePageFrom.AllEstimates;
      const result = hcuiEstimatesQuery.getManagedEstimatePageFrom(storeState);

      expect(result).toEqual(ManageEstimatePageFrom.AllEstimates);
    });
  });
});
