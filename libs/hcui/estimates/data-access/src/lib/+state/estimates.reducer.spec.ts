import { HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { EstimatesState } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesState, reducer } from './estimates.reducer';

describe('HcuiEstimatesReducer', () => {
  describe('deleteAllEstimatesForProject', () => {
    it('should set estimatesForProjectStatus to pending', () => {
      const state = {
        estimatesForProjectStatus: undefined,
      } as HcuiEstimatesState;

      const result = reducer(state, HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }));

      expect(result.estimatesForProjectStatus).toEqual(
        DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectPending
      );
    });
  });

  describe('deleteAllEstimatesForProjectSuccess', () => {
    it('should set estimatesForProjectStatus to success and remove all estimates where the project id is the same as passed in', () => {
      const state = {
        allEstimatesInfo: [
          { id: 'id1', name: 'estimate1', projectId: 'proj_1' },
          { id: 'id2', name: 'estimate2', projectId: 'proj_1' },
          { id: 'id1', name: 'estimate1', projectId: 'proj_1' },
          { id: 'id2', name: 'estimate2', projectId: 'proj_1' },
          { id: 'id3', name: 'estimate3', projectId: 'proj_2' },
        ],
        estimatesForProjectStatus: undefined,
      } as HcuiEstimatesState;

      const result = reducer(state, HcuiEstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: 'proj_1' }));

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
      } as HcuiEstimatesState;

      const result = reducer(state, HcuiEstimateActions.deleteAllEstimatesForProjectFailure({ error: null }));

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
      } as HcuiEstimatesState;
      const estimate = { id: 'test' } as Estimate;

      const result = reducer(
        state,
        HcuiEstimateActions.manageEstimateWithNewProject({
          pendingEstimate: estimate,
          pendingEstimateMode: PendingEstimateMode.Create,
        })
      );

      expect(result.isSpinnerVisible).toEqual(true);
      expect(result.pendingEstimate).toEqual(estimate);
      expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.Create);
    });
  });

  describe('failedProjectCreationFromManageEstimate', () => {
    it('should set pendingEstimate to null, stop the spinner, pendingEstimateMode to none', () => {
      const state = {
        pendingEstimate: {},
        pendingEstimateMode: PendingEstimateMode.Create,
        isSpinnerVisible: true,
      } as HcuiEstimatesState;

      const result = reducer(state, HcuiEstimateActions.failedProjectCreationFromManageEstimate());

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

  describe('createEstimate', () => {
    it('should set createEstimateInformation to undefined and start the spinner', () => {
      const initialState = {
        createEstimateInformation: { success: true },
        isSpinnerVisible: false,
      } as HcuiEstimatesState;

      const result = reducer(
        initialState,
        HcuiEstimateActions.createEstimateJob({
          templateEstimateId: '',
          estimate: { id: 'test' } as Estimate,
          isNewProject: false,
        })
      );

      expect(result.createEstimateInformation).toBeUndefined();
      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('createEstimateJobSuccess', () => {
    it('should set createEstimateInformation with success on true and the estimate, set selectedEstimate and stop the spinner, add the create estimate to allEstimatesInfo, reset selectedPhysicalDrawingId and set isActionResultSuccessfull on true', () => {
      const initialState = {
        allEstimatesInfo: [
          { id: 'id-1', name: 'First Estimate' },
          { id: 'id-2', name: 'Estimate 2' },
        ] as Estimate[],
        isSpinnerVisible: true,
        createEstimateInformation: null,
        selectedEstimate: null,
        selectedEstimateLoaded: false,
        loaded: true,
        estimateLaborChangeSaving: false,
        estimatesNavigationList: {},
        isActionResultSuccessfull: false,
      } as EstimatesState;
      const estimate = {
        id: 'id-create',
        name: 'create',
      } as Estimate;
      const expectedAllEstimatesInfo = [
        { id: 'id-1', name: 'First Estimate' },
        { id: 'id-2', name: 'Estimate 2' },
        { id: 'id-create', name: 'create' },
      ] as Estimate[];

      const result = reducer(
        initialState,
        HcuiEstimateActions.createEstimateJobSuccess({
          createEstimateInformation: { success: true, estimate: estimate },
        })
      );

      expect(result.createEstimateInformation).toEqual({ success: true, estimate: estimate });
      expect(result.selectedEstimate).toEqual(estimate);
      expect(result.isSpinnerVisible).toEqual(false);
      expect(result.allEstimatesInfo).toEqual(expectedAllEstimatesInfo);
      expect(result.selectedPhysicalDrawingId).toBeNull();
      expect(result.isActionResultSuccessfull).toEqual(true);
    });
  });

  describe('createEstimateJobFailed', () => {
    it('should stop the spinner and set createEstimateInformation with success on false and the error message', () => {
      const initialState = {
        createEstimateInformation: null,
        isSpinnerVisible: true,
      } as HcuiEstimatesState;

      const result = reducer(
        initialState,
        HcuiEstimateActions.createEstimateJobFailed({
          createEstimateInformation: { success: false, errorMessage: 'unknown' },
        })
      );

      expect(result.createEstimateInformation).toEqual({ success: false, errorMessage: 'unknown' });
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
        } as HcuiEstimatesState;

        const result = reducer(
          state,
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
      } as HcuiEstimatesState;

      const result = reducer(
        state,
        HcuiEstimateActions.createEstimateWithWbs({
          estimate: { id: 'test' } as Estimate,
        })
      );

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('failedEstimateWithWbsCreation', () => {
    it('should set isSpinnerVisible to false', () => {
      const state = {
        isSpinnerVisible: true,
      } as HcuiEstimatesState;

      const result = reducer(state, HcuiEstimateActions.failedEstimateWithWbsCreation());

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });
});
