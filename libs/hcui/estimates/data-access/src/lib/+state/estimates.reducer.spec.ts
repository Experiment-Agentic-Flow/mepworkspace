import { PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { EstimatesState, EstimateActions as SharedEstimatesActions } from '@hcworkspace/shared/estimating/estimates/data-access';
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

  describe('createEstimateSuccess', () => {
    it('should set createEstimateInformation with success on true and the estimate, set selectedEstimate and stop the spinner, add the create estimate to allEstimatesInfo, reset selectedPhysicalDrawingId and set isActionResultSuccessfull on true', () => {
      const initialState = {
        allEstimatesInfo: [
          { id: 'id-1', name: 'First Estimate' },
          { id: 'id-2', name: 'Estimate 2' },
        ] as Estimate[],
        isSpinnerVisible: true,
        createEstimateInformation: { success: true },
        selectedEstimate: null,
        selectedEstimateLoaded: false,
        loaded: true,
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
        HcuiEstimateActions.createEstimateByOrchestratorSuccess({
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

  describe('createEstimateFailed', () => {
    it('should stop the spinner and set createEstimateInformation with success on false and the error message', () => {
      const initialState = {
        createEstimateInformation: null,
        isSpinnerVisible: true,
      } as HcuiEstimatesState;

      const result = reducer(
        initialState,
        HcuiEstimateActions.createEstimateByOrchestratorFailed({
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

  describe('startCreateEstimate', () => {
    it('should set estimateToCreate in state and start the spinner', () => {
      const initialState = {
        estimateToCreate: undefined,
        isSpinnerVisible: false,
      } as HcuiEstimatesState;

      const result = reducer(
        initialState,
        HcuiEstimateActions.startCreateEstimate({
          estimateToCreate: {
            transactionId: 'test',
            estimateViewModel: { id: 'test' } as Estimate,
            generateNewProject: false,
            customerForest: 'customerForest',
          },
        })
      );

      expect(result.estimateToCreate).toEqual({
        transactionId: 'test',
        estimateViewModel: { id: 'test' } as Estimate,
        generateNewProject: false,
        customerForest: 'customerForest',
      });
      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('clearEstimateToCreate', () => {
    it('should set estimateToCreate to null', () => {
      const initialState = {
        estimateToCreate: {
          transactionId: 'test',
          estimateViewModel: { id: 'test' } as Estimate,
          generateNewProject: false,
        },
      } as HcuiEstimatesState;

      const result = reducer(initialState, HcuiEstimateActions.clearEstimateToCreate());

      expect(result.estimateToCreate).toEqual(null);
    });
  });

  describe('setEstimateToCreateForCopy', () => {
    it('should set estimateToCreate in state', () => {
      const initialState = {
        estimateToCreate: undefined,
      } as HcuiEstimatesState;

      const result = reducer(
        initialState,
        HcuiEstimateActions.setEstimateToCreateForCopy({
          estimateToCreate: {
            transactionId: 'test',
            estimateViewModel: { id: 'test' } as Estimate,
            generateNewProject: false,
          },
        })
      );

      expect(result.estimateToCreate).toEqual({
        transactionId: 'test',
        estimateViewModel: { id: 'test' } as Estimate,
        generateNewProject: false,
      });
    });
  });

  describe('setIsOnCopyEstimateTakeoff', () => {
    [
      { initialState: false, currentState: true },
      { initialState: true, currentState: false },
    ].forEach((testCase) => {
      it('should set isOnCopyEstimateTakeoff', () => {
        const state = {
          isOnCopyEstimateTakeoff: testCase.initialState,
        } as HcuiEstimatesState;

        const result = reducer(
          state,
          HcuiEstimateActions.setIsOnCopyEstimateTakeoff({
            isOnCopyEstimateTakeoff: testCase.currentState,
          })
        );

        expect(result.isOnCopyEstimateTakeoff).toEqual(testCase.currentState);
      });
    });
  });

  describe('createEstimateWithTakeoffSuccess', () => {
    it('should update createEstimateInformation and allEstimatesInfo', () => {
      const initialState = {
        createEstimateInformation: null,
        allEstimatesInfo: [],
        selectedEstimate: null,
      } as HcuiEstimatesState;

      const estimate = {
        id: 'id-1',
        name: 'First Estimate',
      } as Estimate;

      const expectedCreateEstimateInformation = { estimate: estimate, success: true, errorMessage: 'unknown' };
      const result = reducer(
        initialState,
        HcuiEstimateActions.createEstimateWithTakeoffSuccess({
          createEstimateInformation: expectedCreateEstimateInformation,
        })
      );

      expect(result.createEstimateInformation).toEqual(expectedCreateEstimateInformation);
      expect(result.allEstimatesInfo).toEqual([estimate]);
      expect(result.selectedEstimate).toEqual(estimate);
    });
  });

  describe('createEstimateWithTakeoffFailed', () => {
    it('should update createEstimateInformation', () => {
      const initialState = {
        createEstimateInformation: null,
      } as HcuiEstimatesState;

      const expectedCreateEstimateInformation = { success: false, errorMessage: 'unknown' };
      const result = reducer(
        initialState,
        HcuiEstimateActions.createEstimateWithTakeoffFailed({
          createEstimateInformation: expectedCreateEstimateInformation,
        })
      );

      expect(result.createEstimateInformation).toEqual(expectedCreateEstimateInformation);
    });
  });

  describe('setIsInvalidMcaaToken', () => {
    [
      { initialState: false, currentState: true },
      { initialState: true, currentState: false },
    ].forEach((testCase) => {
      it('should set isInvalidMcaaToken', () => {
        const state = {
          isInvalidMcaaToken: testCase.initialState,
        } as HcuiEstimatesState;

        const result = reducer(
          state,
          HcuiEstimateActions.setIsInvalidMcaaToken({
            invalid: testCase.currentState,
          })
        );

        expect(result.isInvalidMcaaToken).toEqual(testCase.currentState);
      });
    });
  });

  describe('copyEstimateWithTakeoffSuccess', () => {
    it('should set isOnCopyEstimateTakeoff to false', () => {
      const state = {
        isOnCopyEstimateTakeoff: true,
      } as HcuiEstimatesState;

      const result = reducer(
        state,
        HcuiEstimateActions.copyEstimateWithTakeoffSuccess()
      );

      expect(result.isOnCopyEstimateTakeoff).toBe(false);
    });
  });

  describe('SharedEstimatesActions.selectEstimate', () => {
    it('should set isInvalidMcaaToken to false', () => {
      const state = {
        isInvalidMcaaToken: true,
      } as HcuiEstimatesState;

      const result = reducer(
        state,
        SharedEstimatesActions.selectEstimate({ id: '12' } as Estimate)
      );

      expect(result.isInvalidMcaaToken).toBe(false);
    });
  });

  describe('HcuiEstimateActions.copyEstimateWithTakeoffFailed', () => {
    it('should set isInvalidMcaaToken and isOnCopyEstimateTakeoff to false', () => {
      const state = {
        isInvalidMcaaToken: true,
        isOnCopyEstimateTakeoff: true,
      } as HcuiEstimatesState;

      const result = reducer(
        state,
        HcuiEstimateActions.copyEstimateWithTakeoffFailed()
      );

      expect(result.isInvalidMcaaToken).toBe(false);
      expect(result.isOnCopyEstimateTakeoff).toBe(false);
    });
  });

  describe('selectEstimateFailure', () => {
    it('should set isOnCopyEstimateTakeoff to false', () => {
      const state = {
        isOnCopyEstimateTakeoff: true,
      } as HcuiEstimatesState;

      const result = reducer(
        state,
        SharedEstimatesActions.selectEstimateFailure({error: 'Error'})
      );

      expect(result.isOnCopyEstimateTakeoff).toBe(false);
    });
  })
});
