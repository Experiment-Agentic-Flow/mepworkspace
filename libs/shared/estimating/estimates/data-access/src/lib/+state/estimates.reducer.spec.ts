import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  DRAFT,
  Estimate,
  EstimateInfo,
  LaborUnits,
  MeasurementSystem,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';

import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import * as EstimateActions from './estimates.actions';
import { EstimatesState, initialState, reducer } from './estimates.reducer';

describe('Estimates Reducer', () => {
  function createEstimates(
    id: string, //uniqueid
    name: string,
    isDeleted: boolean,
    measurementSystem: MeasurementSystem,
    estimateId: string,
    estimatorName: string,
    laborUnits: LaborUnits,
    dueDate: Date,
    isModelBased: boolean = true
  ): Estimate {
    return {
      id,
      name: name || `name-${id}`,
      isDeleted: isDeleted,
      measurementSystem: measurementSystem,
      estimateid: estimateId,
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
    } as Estimate;
  }

  function createEstimatesInfo(
    id: string, //uniqueid
    name: string
  ): EstimateInfo {
    return {
      id,
      name: name || `name-${id}`,
    } as EstimateInfo;
  }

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
        LaborUnits.CustomLabor,
        new Date()
      );

      const oldState: EstimatesState = {
        ...initialState,
        selectedEstimate: estimate,
      };

      delete oldState.allEstimatesInfo;

      const newState = reducer(oldState, action);

      expect(newState.allEstimatesInfo).toEqual([]);
      expect(newState.selectedEstimate).toEqual(estimate);
    });

    it('should reset spinner', () => {
      const oldState: EstimatesState = {
        ...initialState,
        isSpinnerVisible: true,
      };

      const newState = reducer(oldState, EstimateActions.estimatesEffectsInit());

      expect(newState.isSpinnerVisible).toBe(false);
    });
  });

  describe('AllEstimatesInfo actions', () => {
    it('loadAllEstimatesInfo should set loaded to false and isSpinnerVisible to true', () => {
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
      expect(result.isSpinnerVisible).toBeTruthy();
    });

    it('loadAllEstimatesInfoSuccess should return the list of known EstimatesInfo', () => {
      const estimates = [createEstimatesInfo('PRODUCT-AAA', 'name'), createEstimatesInfo('PRODUCT-BBB', 'name')];

      const action = EstimateActions.loadAllEstimatesInfoSuccess({ estimates });
      const result: EstimatesState = reducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.allEstimatesInfo.length).toBe(2);
      expect(result.allEstimatesInfo[1].id).toBe('PRODUCT-BBB');
    });

    it('loadAllEstimatesInfoSuccess should set loaded to true', () => {
      const allEstimatesInfo = [createEstimatesInfo('PRODUCT-AAA', 'name'), createEstimatesInfo('PRODUCT-BBB', 'name')];
      const state = {
        loaded: false,
      } as EstimatesState;

      const action = EstimateActions.loadAllEstimatesInfoSuccess({ estimates: allEstimatesInfo });
      const result = reducer(state, action);

      expect(result.loaded).toBeTruthy();
    });

    it('loadAllEstimatesInfoFailure should set isSpinnerVisible to false', () => {
      const state = {
        loaded: true,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.loadAllEstimatesInfoFailure({ error: 'error' }));

      expect(result.isSpinnerVisible).toBeFalsy();
    });
  });

  describe('Estimate actions', () => {
    describe('loadAndSelectEstimate', () => {
      it('should reset previously selected estimate and set selectedEstimateLoaded to false', () => {
        const state = {
          selectedEstimate: { id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour } as Estimate,
        } as EstimatesState;

        const result = reducer(state, EstimateActions.loadAndSelectEstimate({ id: 'id1' }));

        expect(result.selectedEstimate).toBeNull();
        expect(result.selectedEstimateLoaded).toBeFalsy();
      });

      it('should set selectedSubJob to null', () => {
        const state = {
          selectedSubJob: { id: 'subJob-id', name: 'SubJob Name' } as SubJob,
        } as EstimatesState;

        const result = reducer(state, EstimateActions.loadAndSelectEstimate({ id: 'id1' }));

        expect(result.selectedSubJob).toBeNull();
      });
    });

    it('loadAndSelectEstimateSuccess should set selected estimate and set selectedEstimateLoaded to true', () => {
      const state = {
        selectedEstimate: null,
      } as EstimatesState;
      const selectedEstimate = { id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour } as Estimate;

      const result = reducer(state, EstimateActions.loadAndSelectEstimateSuccess({ estimate: selectedEstimate }));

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
            LaborUnits.CustomLabor,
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
          LaborUnits.CustomLabor,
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

      it('should set isSpinnerVisible to false, isActionResultSuccessfull to true', () => {
        const estimate = createEstimates(
          'id1',
          'newEstimate',
          false,
          MeasurementSystem.UsScale,
          'estimateid',
          'estimatorname',
          LaborUnits.TrimbleLabor,
          new Date()
        );

        const result = reducer(initialState, EstimateActions.createEstimateSuccess({ estimate }));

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

    describe('selectEstimate', () => {
      it('should select estimate and insert it into the list if not already loaded and set selectedEstimate to new estimate, set selectedEstimateLoaded and loaded to true', () => {
        const estimateToSelect = { id: 'next-id' } as Estimate;
        const state = {
          allEstimatesInfo: [],
          loaded: false,
          selectedEstimateLoaded: false,
          selectedEstimate: null,
        } as EstimatesState;

        const result = reducer(state, EstimateActions.selectEstimate({ estimate: estimateToSelect }));

        expect(result.allEstimatesInfo).toEqual([estimateToSelect]);
        expect(result.selectedEstimate).toEqual(estimateToSelect);
        expect(result.loaded).toBe(true);
        expect(result.selectedEstimateLoaded).toBe(true);
      });

      it('should select next estimate and replace it in the list if already loaded', () => {
        const anotherEstimate = { id: 'not-next-id', name: 'Another Name' } as Estimate;
        const nextEstimate = { id: 'next-id', name: 'Next Name' } as Estimate;
        const state = {
          allEstimatesInfo: [{ ...anotherEstimate }, { id: 'next-id', name: 'Existing Next Name' }],
          loaded: false,
          selectedEstimateLoaded: false,
          selectedEstimate: null,
        } as EstimatesState;

        const result = reducer(state, EstimateActions.selectEstimate({ estimate: nextEstimate }));

        expect(result.allEstimatesInfo).toEqual([anotherEstimate, nextEstimate]);

        expect(result.loaded).toBe(true);
        expect(result.selectedEstimateLoaded).toBe(true);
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

    it('updateSelectedEstimate should set isSpinnerVisible to true and isActionResultSuccessfull to false', () => {
      const state = {
        isSpinnerVisible: false,
        isActionResultSuccessfull: true,
      } as EstimatesState;

      const result = reducer(
        state,
        EstimateActions.updateSelectedEstimate({
          estimate: createEstimates(
            'PRODUCT-AAA',
            'name',
            false,
            MeasurementSystem.UsScale,
            'estimateid',
            'estimatorname',
            LaborUnits.CustomLabor,
            new Date()
          ),
        })
      );

      expect(result.isSpinnerVisible).toBeTruthy();
      expect(result.isActionResultSuccessfull).toBeFalsy();
    });

    describe('updateSelectedEstimateSuccess', () => {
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
          LaborUnits.CustomLabor,
          new Date()
        );
        updatedEstimate.projectId = 'new-project-id';
        updatedEstimate.projectName = 'new project name';
        const expectedEstimatesInfo = [updatedEstimate, { id: 'id2', name: 'estimate2', projectId: 'project-id' }];

        const result = reducer(
          state,
          EstimateActions.updateSelectedEstimateSuccess({ estimate: updatedEstimate, showSuccessToast: true })
        );

        expect(result.allEstimatesInfo).toEqual(expectedEstimatesInfo);
        expect(result.isSpinnerVisible).toBeFalsy();
        expect(result.isActionResultSuccessfull).toBeTruthy();
        expect(result.selectedEstimate).toEqual(updatedEstimate);
      });
    });

    it('updateSelectedEstimateFailure should set isSpinnerVisible and isActionResultSuccessfull to false', () => {
      const state = {
        isSpinnerVisible: true,
        isActionResultSuccessfull: true,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.updateSelectedEstimateFailure({ error: 'error' }));

      expect(result.isSpinnerVisible).toEqual(false);
      expect(result.isActionResultSuccessfull).toEqual(false);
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
  });
});
