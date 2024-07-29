import { PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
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

      expect(result.allEstimatesInfo).toEqual([{ id: 'id3', name: 'estimate3', projectId: 'proj_2' } as EstimateInfo]);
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

  describe('startCreateEstimateJob', () => {
    it('should set createEstimateInformation to undefined, estimateToCreate in state and start the spinner', () => {
      const initialState = {
        estimateToCreate: undefined,
        createEstimateInformation: { success: true },
        isSpinnerVisible: false,
      } as HcuiEstimatesState;

      const result = reducer(
        initialState,
        HcuiEstimateActions.startCreateEstimateJob({
          estimateToCreate: {
            transactionId: 'test',
            estimateViewModel: { id: 'test' } as Estimate,
            generateNewProject: false,
            customerForest: 'customerForest'
          },
        })
      );

      expect(result.estimateToCreate).toEqual({
          transactionId: 'test',
          estimateViewModel: { id: 'test' } as Estimate,
          generateNewProject: false,
          customerForest: 'customerForest'
      });
      expect(result.createEstimateInformation).toBeUndefined();
      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('clearEstimateToCreate', () => {
    it('should set estimateToCreate to null', () => {
      const initialState = {
        estimateToCreate:  {
          transactionId: 'test',
          estimateViewModel: { id: 'test' } as Estimate,
          generateNewProject: false,
        }
      } as HcuiEstimatesState;

      const result = reducer(
        initialState,
        HcuiEstimateActions.clearEstimateToCreate()
      );

      expect(result.estimateToCreate).toEqual(null);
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
        estimatesNavigationList: {},
        isActionResultSuccessfull: false,
        estimateToCreate: null,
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
});
