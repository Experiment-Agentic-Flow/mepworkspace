import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { DRAFT, LaborUnits, MeasurementSystem, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { hcuiEstimatesQuery } from './estimates.selectors';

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
  ): HcuiEstimate =>
    ({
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
      industry: Industry.Mechanical,
      status: DRAFT,
      contentLanguage: 'en',
      workBreakdownTreeList: workBreakdownTreeList,
      isModelBased: isModelBased,
    }) as HcuiEstimate;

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
        successOnEstimateTransfer: true,
        errorOnEstimateTransfer: false,
        isSpinnerVisible: false,
        isActionResultSuccessfull: false,
        estimatesForProjectStatus: DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess,
        pendingEstimate: null,
        pendingEstimateMode: null,
      },
    };
  });

  describe('Estimates Selectors', () => {
    it('getEstimatesForProjectStatus() should return the action estimates for project status', () => {
      const result = hcuiEstimatesQuery.getEstimatesForProjectStatus(storeState);

      expect(result).toBe(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess);
    });

    describe('getWbsTreeList()', () => {
      [
        { treeName: 'Work Breakdown', assignedColor: '#363545' },
        { treeName: 'WorkBreakdown2', assignedColor: '#009AD9' },
        { treeName: 'WorkBreakdown3', assignedColor: '#FFBE00' },
        { treeName: 'WorkBreakdown4', assignedColor: '#A45DC3' },
      ].forEach((testCase) => {
        it(`should assign the ${testCase.assignedColor} wbs category color for ${testCase.treeName} tree from reference data`, () => {
          storeState.estimates.selectedEstimate = {
            id: 'PRODUCT-BBB',
            workBreakdownTreeList: [
              <WorkBreakdownTree>{
                id: 'treeId',
                name: testCase.treeName,
              },
            ],
          } as HcuiEstimate;
          storeState.estimates.loaded = true;
          storeState.workBreakdownStructures = {
            wbsReferenceDataList: [
              {
                id: 'ref1',
                treeName: testCase.treeName,
                color: testCase.assignedColor,
                forestId: 'forest1',
                industry: 'Mechanical',
                region: 'US',
                tier: 1,
                treeId: 'tree1',
              },
            ],
          };
          const result = hcuiEstimatesQuery.getWbsTreeList(storeState);

          expect(result).toEqual([
            <WorkBreakdownTree>{
              color: testCase.assignedColor,
              id: 'treeId',
              name: testCase.treeName,
            },
          ]);
        });
      });

      it('should return the list of wbs trees with colors from reference data', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-BBB',
          workBreakdownTreeList: [
            <WorkBreakdownTree>{
              id: 'treeId1',
              name: 'Work Breakdown',
            },
          ],
        } as HcuiEstimate;
        storeState.estimates.loaded = true;
        storeState.workBreakdownStructures = {
          wbsReferenceDataList: [
            {
              id: 'ref1',
              treeName: 'Work Breakdown',
              color: '#363545',
              forestId: 'forest1',
              industry: 'Mechanical',
              region: 'US',
              tier: 1,
              treeId: 'tree1',
            },
          ],
        };
        const result = hcuiEstimatesQuery.getWbsTreeList(storeState);

        expect(result).toEqual([
          <WorkBreakdownTree>{
            color: '#363545',
            id: 'treeId1',
            name: 'Work Breakdown',
          },
        ]);
      });

      it('should not assign color if no matching reference data found', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-BBB',
          workBreakdownTreeList: [
            <WorkBreakdownTree>{
              id: 'treeId1',
              name: 'UnknownTree',
            },
          ],
        } as HcuiEstimate;
        storeState.estimates.loaded = true;
        storeState.workBreakdownStructures = {
          wbsReferenceDataList: [
            {
              id: 'ref1',
              treeName: 'Work Breakdown',
              color: '#363545',
              forestId: 'forest1',
              industry: 'Mechanical',
              region: 'US',
              tier: 1,
              treeId: 'tree1',
            },
          ],
        };
        const result = hcuiEstimatesQuery.getWbsTreeList(storeState);

        expect(result).toEqual([
          <WorkBreakdownTree>{
            id: 'treeId1',
            name: 'UnknownTree',
          },
        ]);
      });

      it('should return trees without colors if reference data is empty', () => {
        storeState.estimates.selectedEstimate = {
          id: 'PRODUCT-BBB',
          workBreakdownTreeList: [
            <WorkBreakdownTree>{
              id: 'treeId1',
              name: 'Work Breakdown',
            },
          ],
        } as HcuiEstimate;
        storeState.estimates.loaded = true;
        storeState.workBreakdownStructures = {
          wbsReferenceDataList: [],
        };
        const result = hcuiEstimatesQuery.getWbsTreeList(storeState);

        expect(result).toEqual([
          <WorkBreakdownTree>{
            id: 'treeId1',
            name: 'Work Breakdown',
          },
        ]);
      });
    });

    it('should return an empty list if the estimate is not loaded', () => {
      const updatedState = {
        estimates: {
          loaded: false,
        },
        workBreakdownStructures: {
          wbsReferenceDataList: [],
        },
      };

      const result = hcuiEstimatesQuery.getWbsTreeList(updatedState);
      expect(result).toEqual([]);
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

    describe('getCreateEstimateInformation()', () => {
      it('should return the createEstimateInformation  from state', () => {
        const createEstimateInfo = { success: true };
        storeState.estimates.createEstimateInformation = createEstimateInfo;
        const result = hcuiEstimatesQuery.getCreateEstimateInformation(storeState);

        expect(result).toEqual(createEstimateInfo);
      });
    });

    describe('getIsOnManageEstimate()', () => {
      [true, false].forEach((value) => {
        it('should return the isOnManageEstimate from state', () => {
          const isOnManageEstimate = value;
          storeState.estimates.isOnManageEstimate = isOnManageEstimate;

          const result = hcuiEstimatesQuery.getIsOnManageEstimate(storeState);

          expect(result).toEqual(isOnManageEstimate);
        });
      });
    });

    describe('getEstimateToCreate()', () => {
      it('should return the createEstimateInformation  from state', () => {
        const estimateToCreate = null;
        storeState.estimates.estimateToCreate = estimateToCreate;
        const result = hcuiEstimatesQuery.getEstimateToCreate(storeState);

        expect(result).toEqual(estimateToCreate);
      });
    });
  });

  describe('getIsInvalidMcaaToken ()', () => {
    [true, false].forEach((value) => {
      it('should return the isInvalidMcaaToken from state', () => {
        storeState.estimates.isInvalidMcaaToken = value;

        const result = hcuiEstimatesQuery.getIsInvalidMcaaToken(storeState);

        expect(result).toEqual(value);
      });
    });
  });

  describe('getIsOnCopyEstimateWithTakeoff ()', () => {
    [true, false].forEach((value) => {
      it('should return the isOnCopyEstimateWithTakeoff from state', () => {
        storeState.estimates.isOnCopyEstimateWithTakeoff = value;

        const result = hcuiEstimatesQuery.getIsOnCopyEstimateWithTakeoff(storeState);

        expect(result).toEqual(value);
      });
    });
  });
});
