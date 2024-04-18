import { HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { Estimate, EstimateInfo, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesState, reducer } from './estimates.reducer';

describe('HcuiEstimatesReducer', () => {
  describe('deleteAllEstimatesForProject', () => {
    it('should set estimatesForProjectStatus to pending', () => {
      const state = {
        estimatesForProjectStatus: undefined,
      };

      const result = reducer(<any>state, HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }));

      expect(result.estimatesForProjectStatus).toEqual(
        DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectPending
      );
    });
  });

  describe('deleteAllEstimatesForProjectSuccess', () => {
    it('should set estimatesForProjectStatus to success and remove all estimates where the project id is the same as passed in', () => {
      const state = {
        loadedEstimates: [
          { id: 'id1', name: 'estimate1', projectId: 'proj_1', laborUnits: LaborUnits.UKLabour },
          { id: 'id2', name: 'estimate2', projectId: 'proj_1', laborUnits: LaborUnits.UKLabour },
          { id: 'id1', name: 'estimate1', projectId: 'proj_1', laborUnits: LaborUnits.UKLabour },
          { id: 'id2', name: 'estimate2', projectId: 'proj_1', laborUnits: LaborUnits.UKLabour },
        ],
        allEstimatesInfo: [
          { id: 'id1', name: 'estimate1', projectId: 'proj_1' },
          { id: 'id2', name: 'estimate2', projectId: 'proj_1' },
          { id: 'id1', name: 'estimate1', projectId: 'proj_1' },
          { id: 'id2', name: 'estimate2', projectId: 'proj_1' },
          { id: 'id3', name: 'estimate3', projectId: 'proj_2' },
        ],
        estimatesForProjectStatus: undefined,
      };

      const result = reducer(
        <any>state,
        HcuiEstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: 'proj_1' })
      );

      expect(result.loadedEstimates).toEqual([]);
      expect(result.allEstimatesInfo).toEqual([{ id: 'id3', name: 'estimate3', projectId: 'proj_2' }]);
      expect(result.estimatesForProjectStatus).toEqual(
        DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess
      );
    });
  });

  describe('deleteAllEstimatesForProjectFailure', () => {
    it('should set estimatesForProjectStatus to fail', () => {
      const state = {
        estimatesForProjectStatus: undefined,
      };

      const result = reducer(<any>state, HcuiEstimateActions.deleteAllEstimatesForProjectFailure({ error: null }));

      expect(result.estimatesForProjectStatus).toEqual(
        DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectFailed
      );
    });
  });

  describe('manageEstimateWithNewProject', () => {
    it('should set pendingEstimate and pendingEstimateMode', () => {
      const state = {
        pendingEstimate: undefined,
        pendingEstimateMode: undefined,
        isSpinnerVisible: false,
        managedEstimatePageFrom: null,
      };

      const result = reducer(
        <any>state,
        HcuiEstimateActions.manageEstimateWithNewProject({
          pendingEstimate: <any>{ id: 'test' },
          pendingEstimateMode: PendingEstimateMode.Create,
        })
      );

      expect(result.isSpinnerVisible).toEqual(true);
      expect(result.pendingEstimate).toEqual(<any>{ id: 'test' });
      expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.Create);
    });
  });

  describe('failedProjectCreationFromManageEstimate', () => {
    it('should set pendingEstimate to null, stop the spinner, pendingEstimateMode to none and managedEstimatePageFrom to null', () => {
      const state = {
        loadedEstimates: [],
        pendingEstimate: {},
        pendingEstimateMode: PendingEstimateMode.Create,
        isSpinnerVisible: true,
      };

      const result = reducer(<any>state, HcuiEstimateActions.failedProjectCreationFromManageEstimate());

      expect(result.isSpinnerVisible).toEqual(false);
      expect(result.pendingEstimate).toEqual(null);
      expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.None);
    });
  });

  describe('addProjectDetailsToEditedEstimate', () => {
    it('should update the allEstimatesInfo list containing all estimates after project details were added after an estimated was successfully edited', () => {
      const state = {
        allEstimatesInfo: [
          {
            id: 'id1',
            name: 'name1',
            estimatorName: 'estimator1',
            dueDate: null,
            createdDate: null,
            status: 'Draft',
            projectId: 'project-id',
            projectName: 'project name',
            hasAccessToProject: true,
          } as EstimateInfo,
          {
            id: 'id2',
            name: 'name2',
            estimatorName: 'estimator2',
            dueDate: null,
            createdDate: null,
            status: 'Draft',
            projectId: 'project-id',
            projectName: 'project name',
            hasAccessToProject: true,
          } as EstimateInfo,
        ] as EstimateInfo[],
      } as HcuiEstimatesState;
      const expectedAllEstimatesInfo = [
        {
          id: 'id1',
          name: 'name-changed',
          estimatorName: 'estimator1',
          dueDate: null,
          createdDate: null,
          status: 'Draft',
          projectId: 'project-id-changed',
          projectName: 'project name-changed',
          hasAccessToProject: true,
        } as EstimateInfo,
        {
          id: 'id2',
          name: 'name2',
          estimatorName: 'estimator2',
          dueDate: null,
          createdDate: null,
          status: 'Draft',
          projectId: 'project-id',
          projectName: 'project name',
          hasAccessToProject: true,
        } as EstimateInfo,
      ] as EstimateInfo[];

      const actionEstimate = {
        id: 'id1',
        projectId: 'project-id-changed',
        name: 'name-changed',
        estimatorName: 'estimator1',
        dueDate: null,
        createdDate: null,
        status: 'Draft',
        projectName: 'project name-changed',
        hasAccessToProject: true,
      } as HcuiEstimate;

      const result = reducer(
        state,
        HcuiEstimateActions.addProjectDetailsToEditedEstimate({
          estimate: actionEstimate,
        })
      );

      expect(result.allEstimatesInfo).toEqual(expectedAllEstimatesInfo);
    });
  });

  describe('setHasEstimatesWithoutProject', () => {
    [
      { initialState: false, currentState: true },
      { initialState: true, currentState: false },
    ].forEach((testCase) => {
      it('should set hasEstimatesWithoutProject', () => {
        const state = {
          hasEstimatesWithoutProject: testCase.initialState,
        };

        const result = reducer(
          <any>state,
          HcuiEstimateActions.setHasEstimatesWithoutProject({
            hasEstimatesWithoutProject: testCase.currentState,
          })
        );

        expect(result.hasEstimatesWithoutProject).toEqual(testCase.currentState);
      });
    });
  });

  describe('duplicateEstimate', () => {
    it('should set duplicateEstimateInformation to undefined and start the spinner', () => {
      const initialState = {
        duplicateEstimateInformation: { success: true },
        isSpinnerVisible: false,
      };

      const result = reducer(
        <any>initialState,
        HcuiEstimateActions.duplicateEstimate({
          estimateIdToCopyFrom: '',
          estimate: <any>{ id: 'test' },
          isNewProject: false,
        })
      );

      expect(result.duplicateEstimateInformation).toBeUndefined();
      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('duplicateEstimateSuccess', () => {
    it('should set duplicateEstimateInformation with success on true and the estimate, set selectedId and stop the spinner', () => {
      const initialState = {
        loadedEstimates: [{ id: 'test', projectId: 'project-id' }],
        selectedId: '',
        isSpinnerVisible: true,
        duplicateEstimateInformation: null,
        allEstimatesInfo: [],
      };

      const estimate: Estimate = <any>{
        id: 'estimate-1',
      };

      const result = reducer(
        <any>initialState,
        HcuiEstimateActions.duplicateEstimateSuccess({
          duplicateEstimateInformation: { success: true, estimate: estimate },
        })
      );

      expect(result.duplicateEstimateInformation).toEqual({ success: true, estimate: estimate });
      expect(result.loadedEstimates).toContain(estimate);
      expect(result.selectedId).toEqual(estimate.id);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('duplicateEstimateFailed', () => {
    it('should stop the spinner and set duplicateEstimateInformation with success on false and the error message', () => {
      const initialState = {
        duplicateEstimateInformation: null,
        isSpinnerVisible: true,
      };

      const result = reducer(
        <any>initialState,
        HcuiEstimateActions.duplicateEstimateFailed({
          duplicateEstimateInformation: { success: false, errorMessage: 'unknown' },
        })
      );

      expect(result.duplicateEstimateInformation).toEqual({ success: false, errorMessage: 'unknown' });
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('setIsOnManageEstimate', () => {
    [
      { initialState: false, currentState: true },
      { initialState: true, currentState: false },
    ].forEach((testCase) => {
      it('should set isOnManageEstimate', () => {
        const state = {
          isOnManageEstimate: testCase.initialState,
        };

        const result = reducer(
          <any>state,
          HcuiEstimateActions.setIsOnManageEstimate({
            isOnManageEstimate: testCase.currentState,
          })
        );

        expect(result.isOnManageEstimate).toEqual(testCase.currentState);
      });
    });
  });

  describe('createEstimateWithWbs', () => {
    it('should set isSpinnerVisible to true', () => {
      const state = {
        isSpinnerVisible: false,
      };

      const result = reducer(
        <any>state,
        HcuiEstimateActions.createEstimateWithWbs({
          estimate: <any>{ id: 'test' },
        })
      );

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('failedEstimateWithWbsCreation', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = {
        isSpinnerVisible: true,
      };

      const result = reducer(<any>state, HcuiEstimateActions.failedEstimateWithWbsCreation());

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });
});
