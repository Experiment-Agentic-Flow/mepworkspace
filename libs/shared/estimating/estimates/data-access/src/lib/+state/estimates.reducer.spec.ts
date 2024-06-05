import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  Estimate,
  MeasurementSystem,
  DRAFT,
  SubJob,
  EstimateWithCustomerId,
  LaborUnits,
  EstimateInfo,
} from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';

import * as EstimateActions from './estimates.actions';
import { EstimatesState, initialState, reducer } from './estimates.reducer';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

describe('Estimates Reducer', () => {
  let createEstimates;
  let createEstimatesInfo;

  beforeEach(() => {
    createEstimates = (
      id: string, //uniqueid
      name: string,
      isDeleted: boolean,
      measurementSystem: MeasurementSystem,
      estimateid: string,
      estimatorName: string,
      laborUnits: LaborUnits,
      dueDate: Date,
      isModelBased: boolean = true
    ): Estimate =>
      ({
        id,
        name: name || `name-${id}`,
        isDeleted: isDeleted,
        measurementSystem: measurementSystem,
        estimateid: estimateid,
        estimatorName: estimatorName,
        dueDate: dueDate,
        createdDate: new Date(),
        laborUnits: laborUnits,
        availableLaborUnits: [],
        priceUpdateAvailable: null,
        datePriceUpdateAvailable: new Date(),
        physicalDrawings: [],
        currency: Currency.USD,
        mcaaLaborChosen: false,
        region: 'US',
        industry: DiscriminatorIndustry.Mechanical,
        status: DRAFT,
        contentLanguage: 'en',
        isModelBased: isModelBased,
        projectId: undefined,
      } as Estimate);

    createEstimatesInfo = (
      id: string, //uniqueid
      name: string
    ): EstimateInfo =>
      ({
        id,
        name: name || `name-${id}`,
      } as EstimateInfo);
  });

  describe('estimatesEffectsInit', () => {
    it('should set missing properties to initial state, but not ones that already have values', () => {
      const action = EstimateActions.estimatesEffectsInit();

      const estimate = createEstimates(
        'PRODUCT-AAA',
        'name',
        false,
        MeasurementSystem.UsScale,
        'estimateid',
        'estimatorname',
        new Date()
      );

      const oldState = {
        ...initialState,
        selectedEstimate: estimate,
      };

      delete oldState.allEstimatesInfo;

      const newState = reducer(oldState, action);

      expect(newState.allEstimatesInfo).toEqual([]);
      expect(newState.selectedEstimate).toEqual(estimate);
    });
  });

  describe('AllEstimatesInfo actions', () => {
    it('loadAllEstimatesInfo should set estimateLaborChangeSaving to false', () => {
      const allUserProjects = [
        {
          id: 'project-id1',
          name: 'project1',
        },
        {
          id: 'project-id2',
          name: 'project2',
        },
      ] as ProjectResponse[];
      const state = {
        estimateLaborChangeSaving: true,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.loadAllEstimatesInfo({ userProjects: allUserProjects }));

      expect(result.estimateLaborChangeSaving).toBeFalsy();
    });

    it('loadAllEstimatesInfo should set loaded to false', () => {
      const allUserProjects = [
        {
          id: 'project-id1',
          name: 'project1',
        },
        {
          id: 'project-id2',
          name: 'project2',
        },
      ] as ProjectResponse[];
      const state = {
        loaded: true,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.loadAllEstimatesInfo({ userProjects: allUserProjects }));

      expect(result.loaded).toBeFalsy();
    });

    it('loadAllEstimatesInfoSuccess should return the list of known EstimatesInfo', () => {
      const estimates = [
        createEstimatesInfo('PRODUCT-AAA', 'name', 'projectId'),
        createEstimatesInfo('PRODUCT-BBB', 'name', 'projectId'),
      ];

      const action = EstimateActions.loadAllEstimatesInfoSuccess({ estimates });
      const result: EstimatesState = reducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.allEstimatesInfo.length).toBe(2);
      expect(result.allEstimatesInfo[1].id).toBe('PRODUCT-BBB');
    });

    it('loadAllEstimatesInfoSuccess should set loaded to true', () => {
      const allEstimatesInfo = [
        createEstimatesInfo('PRODUCT-AAA', 'name', 'projectId'),
        createEstimatesInfo('PRODUCT-BBB', 'name', 'projectId'),
      ];
      const state = {
        loaded: false,
      } as EstimatesState;

      const action = EstimateActions.loadAllEstimatesInfoSuccess({ estimates: allEstimatesInfo });
      const result = reducer(state, action);

      expect(result.loaded).toBeTruthy();
    });
  });

  describe('Estimate actions', () => {
    describe('selectEstimate', () => {
      it('should reset previously selected estimate and set selectedEstimateLoaded to false', () => {
        const state = {
          selectedEstimate: { id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour } as Estimate,
        } as EstimatesState;

        const result = reducer(state, EstimateActions.selectEstimate({ id: 'id1' }));

        expect(result.selectedEstimate).toBeNull();
        expect(result.selectedEstimateLoaded).toBeFalsy();
      });

      it('should set selectedPhysicalDrawingId and selectedSubJob to null', () => {
        const state = {
          selectedPhysicalDrawingId: 'drawing-id',
          selectedSubJob: { id: 'subJob-id', name: 'SubJob Name' } as SubJob,
        } as EstimatesState;

        const result = reducer(state, EstimateActions.selectEstimate({ id: 'id1' }));

        expect(result.selectedPhysicalDrawingId).toBeNull();
        expect(result.selectedSubJob).toBeNull();
      });
    });

    it('selectEstimateSuccess should set selected estimate and set selectedEstimateLoaded to true', () => {
      const state = {
        selectedEstimate: null,
      } as EstimatesState;
      const selectedEstimate = { id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour } as Estimate;

      const result = reducer(state, EstimateActions.selectEstimateSuccess({ estimate: selectedEstimate }));

      expect(result.selectedEstimate).toEqual(selectedEstimate);
      expect(result.selectedEstimateLoaded).toBeTruthy();
    });

    it('updateEstimate should update the selected estimate', () => {
      const state = {
        selectedEstimate: { id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour } as Estimate,
      } as EstimatesState;
      const updatedEstimate = { id: 'id2', name: 'estimate2' } as Estimate;

      const result = reducer(state, EstimateActions.updateEstimate({ updatedEstimate }));

      expect(result.selectedEstimate).toEqual(updatedEstimate);
    });

    it('createEstimate should set isSpinnerVisible to true and isActionResultSuccessfull on false', () => {
      const state = {
        isSpinnerVisible: false,
      } as EstimatesState;

      const result = reducer(
        state,
        EstimateActions.createEstimate({
          estimate: createEstimates(
            'PRODUCT-AAA',
            'name',
            false,
            MeasurementSystem.UsScale,
            'estimateid',
            'estimatorname',
            new Date()
          ),
        })
      );

      expect(result.isSpinnerVisible).toBeTruthy();
      expect(result.isActionResultSuccessfull).toBeFalsy();
    });

    describe('createEstimateSuccess', () => {
      it('should add the new estimate to allEstimatesInfo and set selectedEstimate with the new estimate', () => {
        const state = {
          selectedEstimate: null,
          allEstimatesInfo: [{ id: 'id1', name: 'estimate1' }],
        } as EstimatesState;
        const newEstimate = createEstimates(
          'PRODUCT-AAA',
          'name',
          false,
          MeasurementSystem.UsScale,
          'estimateid',
          'estimatorname',
          new Date()
        );
        const expectedAllEstimatesInfo = [{ id: 'id1', name: 'estimate1' }, newEstimate];

        const result = reducer(
          state,
          EstimateActions.createEstimateSuccess({
            estimate: newEstimate,
          })
        );

        expect(result.selectedEstimate).toEqual(newEstimate);
        expect(result.allEstimatesInfo).toEqual(expectedAllEstimatesInfo);
      });

      it('should set selectedPhysicalDrawingId to null and isSpinnerVisible to false, isActionResultSuccessfull to true', () => {
        const estimate = createEstimates(
          'id1',
          'newEstimate',
          false,
          MeasurementSystem.UsScale,
          'estimateid',
          'estimatorname',
          new Date(),
          LaborUnits.TrimbleLabor
        );

        const result = reducer(initialState, EstimateActions.createEstimateSuccess({ estimate }));

        expect(result.selectedPhysicalDrawingId).toBeNull();
        expect(result.isSpinnerVisible).toBeFalsy();
        expect(result.isActionResultSuccessfull).toBeTruthy();
      });
    });

    it('createEstimateFailure should set isSpinnerVisible to false, isActionResultSuccessfull tof false', () => {
      const state = {
        isSpinnerVisible: true,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.createEstimateFailure({ error: 'error' }));

      expect(result.isSpinnerVisible).toBeFalsy();
      expect(result.isActionResultSuccessfull).toBeFalsy();
    });

    describe('selectNextEstimate', () => {
      it('should do nothing if next estimate is not set', () => {
        const state = {          
          nextEstimate: null,
          allEstimatesInfo: [],
          loaded: false,
          selectedEstimateLoaded: false,
          selectedEstimate: null,
        } as EstimatesState;

        const result = reducer(state, EstimateActions.selectNextEstimate());

        expect(result).toBe(state);
      });

      it('should select next estimate and insert it into the list if not already loaded and set selectedEstimate to new estimate, set selectedEstimateLoaded and loaded to true', () => {
        const nextEstimate = { id: 'next-id' } as Estimate;
        const state = {
          nextEstimate,
          allEstimatesInfo: [],
          loaded: false,
          selectedEstimateLoaded: false,
          selectedEstimate: null,
        } as EstimatesState;

        const result = reducer(state, EstimateActions.selectNextEstimate());

        expect(result.allEstimatesInfo).toEqual([nextEstimate]);
        expect(result.selectedEstimate).toEqual(nextEstimate);
        expect(result.loaded).toBe(true);
        expect(result.selectedEstimateLoaded).toBe(true);
      });

      it('should set nextEstimate and selectedPhysicalDrawingId to null', () => {
        const nextEstimate = { id: 'next-id' } as Estimate;
        const state = {
          nextEstimate,
          allEstimatesInfo: [],
          loaded: false,
          selectedEstimateLoaded: false,
          selectedEstimate: null,
        } as EstimatesState;

        const result = reducer(state, EstimateActions.selectNextEstimate());

        expect(result.nextEstimate).toBeNull();
        expect(result.selectedPhysicalDrawingId).toBeNull();
      });

      it('should select next estimate and replace it in the list if already loaded', () => {
        const anotherEstimate = { id: 'not-next-id', name: 'Another Name' } as Estimate;
        const nextEstimate = { id: 'next-id', name: 'Next Name' } as Estimate;
        const state = {
          nextEstimate,
          allEstimatesInfo: [{ ...anotherEstimate }, { id: 'next-id', name: 'Existing Next Name' }],
          loaded: false,
          selectedEstimateLoaded: false,
          selectedEstimate: null,
        } as EstimatesState;
  
        const result = reducer(state, EstimateActions.selectNextEstimate());
  
        expect(result.allEstimatesInfo).toEqual([anotherEstimate, nextEstimate]);
  
        expect(result.nextEstimate).toBeFalsy();
        expect(result.loaded).toBe(true);
        expect(result.selectedEstimateLoaded).toBe(true);
      });

      it('should apply pending update to next estimate and rename an existing subJob', () => {
        const anotherEstimate = { id: 'not-next-id', name: 'Another Name' } as Estimate;
        const nextEstimate = {
          id: 'next-id',
          name: 'Next Name',
          subJobs: [{ id: 'existing-subJob-id', name: 'Updated SubJob Name' }],
        } as Estimate;
        const state = {
          nextEstimate,
          allEstimatesInfo: [{ ...anotherEstimate }, { id: 'next-id', name: 'Existing Next Name' }],
          loaded: false,
          selectedEstimateLoaded: false,
          selectedEstimate: null,
          pendingUpdate: {
            estimateId: 'next-id',
            subJobs: [
              { id: 'subJob-id', name: 'SubJob Name' },
              { id: 'existing-subJob-id', name: 'Renamed SubJob' },
            ],
            systemOfMeasurement: MeasurementSystem.MetricScale,
            industry: null,
          },
        } as EstimatesState;
  
        const expectedNextEstimate = {
          id: 'next-id',
          name: 'Next Name',
          measurementSystem: MeasurementSystem.MetricScale,
          industry: null,
          subJobs: [
            { id: 'existing-subJob-id', name: 'Renamed SubJob' },
            { id: 'subJob-id', name: 'SubJob Name' },
          ],
        } as Estimate;
        const result = reducer(state, EstimateActions.selectNextEstimate());
  
        expect(result.allEstimatesInfo).toEqual([anotherEstimate, expectedNextEstimate]);
        expect(result.selectedEstimate).toEqual(expectedNextEstimate);
      });

      it('should apply pending update to next estimate and insert subJob', () => {
        const anotherEstimate = { id: 'not-next-id', name: 'Another Name' } as Estimate;
        const nextEstimate = {
          id: 'next-id',
          name: 'Next Name',
        } as Estimate;
        const state = {
          nextEstimate,
          allEstimatesInfo: [{ ...anotherEstimate }, { id: 'next-id', name: 'Existing Next Name' }],
          loaded: false,
          selectedEstimateLoaded: false,
          selectedEstimate: null,
          pendingUpdate: {
            estimateId: 'next-id',
            subJobs: [{ id: 'subJob-id', name: 'SubJob Name' }],
          },
        } as EstimatesState;
  
        const expectedNextEstimate = {
          id: 'next-id',
          name: 'Next Name',
          subJobs: [{ id: 'subJob-id', name: 'SubJob Name' }],
        } as Estimate;
        const result = reducer(state, EstimateActions.selectNextEstimate());
  
        expect(result.allEstimatesInfo).toEqual([anotherEstimate, expectedNextEstimate]);
      });
    });

    it('deleteEstimateSuccess should set selectedEstimate to null and delete the selected estimate from allEstimatesInfo', () => {
      const state = {
        allEstimatesInfo: [
          { id: 'id1', name: 'estimate1', projectId: 'project-id' },
          { id: 'id2', name: 'estimate2', projectId: 'project-id' },
        ] as EstimateInfo[],
      } as EstimatesState;

      const expectedEstimatesInfo = [{ id: 'id2', name: 'estimate2', projectId: 'project-id' } as EstimateInfo];

      const result = reducer(state, EstimateActions.deleteEstimateSuccess({ id: 'id1' }));

      expect(result.selectedEstimate).toBeNull();
      expect(result.allEstimatesInfo).toEqual(expectedEstimatesInfo);
    });

    it('editEstimate should set isSpinnerVisible and estimateLaborChangeSaving to true and isActionResultSuccessfull to false', () => {
      const state = {
        isSpinnerVisible: false,
        estimateLaborChangeSaving: false,
        isActionResultSuccessfull: true,
      } as EstimatesState;

      const result = reducer(
        state,
        EstimateActions.editEstimate({
          estimate: createEstimates(
            'PRODUCT-AAA',
            'name',
            false,
            MeasurementSystem.UsScale,
            'estimateid',
            'estimatorname',
            new Date()
          ),
        })
      );

      expect(result.isSpinnerVisible).toBeTruthy();
      expect(result.estimateLaborChangeSaving).toBeTruthy();
      expect(result.isActionResultSuccessfull).toBeFalsy();
    });

    describe('editEstimateSuccess', () => {
      it('should update the estimate in all allEstimatesInfo, put isSpinnerVisible on false, isActionResultSuccessfull on true and selected estimate', () => {
        const state = {
          allEstimatesInfo: [
            { id: 'id1', name: 'estimate1', projectId: 'project-id' },
            { id: 'id2', name: 'estimate2', projectId: 'project-id' },
          ] as EstimateInfo[],
        } as EstimatesState;
        const updatedEstimate = createEstimates(
          'id1',
          'newEstimate',
          false,
          MeasurementSystem.UsScale,
          'estimateid',
          'estimatorname',
          new Date()
        );
        updatedEstimate.projectId = 'new-project-id';
        updatedEstimate.projectName = 'new project name';
        const expectedEstimatesInfo = [updatedEstimate, { id: 'id2', name: 'estimate2', projectId: 'project-id' }];

        const result = reducer(state, EstimateActions.editEstimateSuccess({ estimate: updatedEstimate }));

        expect(result.allEstimatesInfo).toEqual(expectedEstimatesInfo);
        expect(result.isSpinnerVisible).toBeFalsy();
        expect(result.isActionResultSuccessfull).toBeTruthy();
        expect(result.selectedEstimate).toEqual(updatedEstimate);
      });

      it('should reset pending update for edited estimate', () => {
        const state = {
          pendingUpdate: { estimateId: 'estimate-id' },
          allEstimatesInfo: [{ id: 'estimate-id' }],
        } as EstimatesState;

        const result = reducer(
          state,
          EstimateActions.editEstimateSuccess({
            estimate: { id: 'estimate-id', projectId: 'project-id' } as Estimate,
          })
        );

        expect(result.pendingUpdate).toBeNull();
      });

      it('should NOT reset pending update for different edited estimate', () => {
        const state = {
          pendingUpdate: { estimateId: 'not-estimate-id' },
          allEstimatesInfo: [{ id: 'estimate-id' }],
        } as EstimatesState;

        const result = reducer(
          state,
          EstimateActions.editEstimateSuccess({
            estimate: { id: 'estimate-id', projectId: 'project-id' } as Estimate,
          })
        );

        expect(result.pendingUpdate).toEqual({ estimateId: 'not-estimate-id' });
      });
    });

    it('editEstimateFailure should set estimateLaborChangeSaving, isSpinnerVisible and isActionResultSuccessfull to false', () => {
      const state = {
        estimateLaborChangeSaving: true,
        isSpinnerVisible: true,
        isActionResultSuccessfull: true,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.editEstimateFailure({ error: 'error' }));

      expect(result.estimateLaborChangeSaving).toEqual(false);
      expect(result.isSpinnerVisible).toEqual(false);
      expect(result.isActionResultSuccessfull).toEqual(false);
    });

    it('selectPhysicalDrawing should set the selectedPhysicalDrawingId', () => {
      const state = {
        selectedPhysicalDrawingId: null,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.selectPhysicalDrawing({ drawingId: 'drawing-id' }));

      expect(result.selectedPhysicalDrawingId).toEqual('drawing-id');
    });

    it('changeLaborSavingStatus should set estimateLaborChangeSaving', () => {
      const state = {
        estimateLaborChangeSaving: false,
      } as EstimatesState;

      const result = reducer(initialState, EstimateActions.changeLaborSavingStatus({ change: true }));

      expect(result.estimateLaborChangeSaving).toBeTruthy();
    });

    it('clearSelectedEstimate should set selectedId to null and selectedEstimateLoaded to false', () => {
      const state = {
        selectedEstimate: { id: '123456' } as Estimate,
        selectedEstimateLoaded: true,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.clearSelectedEstimate());

      expect(result.selectedEstimate).toEqual(null);
      expect(result.selectedEstimateLoaded).toEqual(false);
    });

    describe('setNextSubJob', () => {
      it('should set selectedSubJob', () => {
        const state = {
          selectedSubJob: null,
        } as EstimatesState;
        const result = reducer(
          state,
          EstimateActions.setNextSubJob({ estimateId: 'estimate-id', subJob: { id: 'sub-id', name: 'Sub Name' } })
        );
        expect(result.selectedSubJob).toEqual({ id: 'sub-id', name: 'Sub Name' });
      });

      it('should create pendingUpdate with subJob if update is not already pending', () => {
        const state = {
          pendingUpdate: null,
        } as EstimatesState;
        const result = reducer(
          state,
          EstimateActions.setNextSubJob({ estimateId: 'estimate-id', subJob: { id: 'sub-id', name: 'Sub Name' } })
        );
        expect(result.pendingUpdate).toEqual({
          estimateId: 'estimate-id',
          subJobs: [{ id: 'sub-id', name: 'Sub Name' }],
        });
      });

      it('should replace pendingUpdate if for different estimate', () => {
        const state = {
          pendingUpdate: { estimateId: 'not-estimate-id' },
        } as EstimatesState;

        const result = reducer(
          state,
          EstimateActions.setNextSubJob({ estimateId: 'estimate-id', subJob: { id: 'sub-id', name: 'Sub Name' } })
        );

        expect(result.pendingUpdate).toEqual({
          estimateId: 'estimate-id',
          subJobs: [{ id: 'sub-id', name: 'Sub Name' }],
        });
      });

      it('should add to pendingUpdate if for same estimate', () => {
        const state = {
          pendingUpdate: { estimateId: 'estimate-id', subJobs: [{ id: 'other-sub-id', name: 'Other Sub Name' }] },
        } as EstimatesState;

        const result = reducer(
          state,
          EstimateActions.setNextSubJob({ estimateId: 'estimate-id', subJob: { id: 'sub-id', name: 'Sub Name' } })
        );

        expect(result.pendingUpdate).toEqual({
          estimateId: 'estimate-id',
          subJobs: [
            { id: 'other-sub-id', name: 'Other Sub Name' },
            { id: 'sub-id', name: 'Sub Name' },
          ],
        });
      });
    });

    it('selectSubJob should set selectSubJob', () => {
      const subJob: SubJob = { id: '1', name: 'sub job 1' };
      const state = {
        selectedSubJob: { id: 'not-1', name: 'not sub job 1' },
      } as EstimatesState;

      const result = reducer(state, EstimateActions.selectSubJob({ subJob }));

      expect(result.selectedSubJob).toEqual(subJob);
    });

    it('clearSelectedSubJob should set clearSelectedSubJob', () => {
      const subJob: SubJob = { id: '1', name: 'sub job 1' };
      const state = {
        selectedSubJob: subJob,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.clearSelectedSubJob());

      expect(result.selectedSubJob).toBeNull();
    });

    it('setNextEstimate should set next estimate', () => {
      const state = {
        nextEstimate: {
          id: 'id1',
          customerId: 'customerId1',
        } as EstimateWithCustomerId,
      } as EstimatesState;

      const expectedNextSelectedEstimate = {
        id: 'id2',
        customerId: 'customerId',
      } as EstimateWithCustomerId;

      const result = reducer(state, EstimateActions.setNextEstimate({ estimate: expectedNextSelectedEstimate }));

      expect(result.nextEstimate).toEqual(expectedNextSelectedEstimate);
    });

    describe('updateMeasurementAndIndustry', () => {
      it('should update pending with systemOfMeasurement and industry and keep existing subJobs if update is for same estimate', () => {
        const state = {
          pendingUpdate: {
            estimateId: 'id1',
            subJobs: [{ id: 'subJob-id', name: 'SubJob Name' }],
          } as EstimatesState['pendingUpdate'],
        } as EstimatesState;

        const expectedPendingUpdate = {
          estimateId: 'id1',
          subJobs: [{ id: 'subJob-id', name: 'SubJob Name' }],
          systemOfMeasurement: MeasurementSystem.UsScale,
          industry: DiscriminatorIndustry.Electrical,
        } as EstimatesState['pendingUpdate'];

        const result = reducer(
          state,
          EstimateActions.updateMeasurementAndIndustry({
            estimateId: 'id1',
            systemOfMeasurement: MeasurementSystem.UsScale,
            industry: DiscriminatorIndustry.Electrical,
          })
        );

        expect(result.pendingUpdate).toEqual(expectedPendingUpdate);
      });

      it('should update pending with systemOfMeasurement and industry and discard existing subJobs if update is for an other estimate', () => {
        const state = {
          pendingUpdate: {
            estimateId: 'id1',
            subJobs: [{ id: 'subJob-id', name: 'SubJob Name' }],
            systemOfMeasurement: MeasurementSystem.MetricScale,
            industry: DiscriminatorIndustry.Mechanical,
          } as EstimatesState['pendingUpdate'],
        } as EstimatesState;

        const expectedPendingUpdate = {
          estimateId: 'other_id1',
          systemOfMeasurement: MeasurementSystem.UsScale,
          industry: DiscriminatorIndustry.Electrical,
        } as EstimatesState['pendingUpdate'];

        const result = reducer(
          state,
          EstimateActions.updateMeasurementAndIndustry({
            estimateId: 'other_id1',
            systemOfMeasurement: MeasurementSystem.UsScale,
            industry: DiscriminatorIndustry.Electrical,
          })
        );

        expect(result.pendingUpdate).toEqual(expectedPendingUpdate);
      });

      it('should create pending with systemOfMeasurement and industry', () => {
        const state = {
          pendingUpdate: null,
        } as EstimatesState;

        const expectedPendingUpdate = {
          estimateId: 'id1',
          systemOfMeasurement: MeasurementSystem.UsScale,
          industry: DiscriminatorIndustry.Electrical,
        } as EstimatesState['pendingUpdate'];

        const result = reducer(
          state,
          EstimateActions.updateMeasurementAndIndustry({
            estimateId: 'id1',
            systemOfMeasurement: MeasurementSystem.UsScale,
            industry: DiscriminatorIndustry.Electrical,
          })
        );

        expect(result.pendingUpdate).toEqual(expectedPendingUpdate);
      });
    });
  });
});
