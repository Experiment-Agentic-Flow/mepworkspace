import { PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import * as HcuiEstimateActions from './estimates.actions';
import { reducer } from './estimates.reducer';

describe('HcuiEstimatesReducer', () => {
  it('should set estimatesForProjectStatus to pending on DeleteAllEstimatesForProject', () => {
    const state = {
      estimatesForProjectStatus: undefined,
    };

    const result = reducer(<any>state, HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }));

    expect(result.estimatesForProjectStatus).toEqual(
      DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectPending
    );
  });

  it('should set estimatesForProjectStatus to success and remove all estimates where the project id is the same as passed in on deleteAllEstimatesForProjectSuccess', () => {
    const state = {
      estimateList: [
        { id: 'id1', name: 'estimate1', projectId: null, laborUnits: LaborUnits.UKLabour },
        { id: 'id2', name: 'estimate2', projectId: 'Proj_2', laborUnits: LaborUnits.CHLabour },
        { id: 'id1', name: 'estimate1', projectId: 'proj_1', laborUnits: LaborUnits.UKLabour },
        { id: 'id2', name: 'estimate2', projectId: 'proj_1', laborUnits: LaborUnits.CHLabour },
      ],
      estimatesForProjectStatus: undefined,
    };

    const result = reducer(
      <any>state,
      HcuiEstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: 'proj_1' })
    );

    expect(result.estimateList).toEqual(<any>[
      { id: 'id1', name: 'estimate1', projectId: null, laborUnits: LaborUnits.UKLabour },
      { id: 'id2', name: 'estimate2', projectId: 'Proj_2', laborUnits: LaborUnits.CHLabour },
    ]);
    expect(result.estimatesForProjectStatus).toEqual(
      DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess
    );
  });

  it('should set estimatesForProjectStatus to fail on deleteAllEstimatesForProjectFailure', () => {
    const state = {
      estimatesForProjectStatus: undefined,
    };

    const result = reducer(<any>state, HcuiEstimateActions.deleteAllEstimatesForProjectFailure({ error: null }));

    expect(result.estimatesForProjectStatus).toEqual(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectFailed);
  });

  it('should set pendingEstimate and pendingEstimateMode on manageEstimateWithNewProject', () => {
    const state = {
      pendingEstimate: undefined,
      pendingEstimateMode: undefined,
      isSpinnerVisible: false,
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

  it('should set pendingEstimate to null, stop the spinner and pendingEstimateMode to none on createEstimateSuccess', () => {
    const state = {
      estimateList: [],
      pendingEstimate: {},
      pendingEstimateMode: PendingEstimateMode.Create,
      isSpinnerVisible: true,
    };

    const result = reducer(<any>state, EstimateActions.createEstimateSuccess({ estimate: <any>{ id: 'test' } }));

    expect(result.isSpinnerVisible).toEqual(false);
    expect(result.pendingEstimate).toEqual(null);
    expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.None);
  });

  it('should set pendingEstimate to null, stop the spinner and pendingEstimateMode to none on failedProjectCreationFromManageEstimate', () => {
    const state = {
      estimateList: [],
      pendingEstimate: {},
      pendingEstimateMode: PendingEstimateMode.Create,
      isSpinnerVisible: true,
    };

    const result = reducer(<any>state, HcuiEstimateActions.failedProjectCreationFromManageEstimate());

    expect(result.isSpinnerVisible).toEqual(false);
    expect(result.pendingEstimate).toEqual(null);
    expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.None);
  });

  it('should set pendingEstimate to null, stop the spinner and pendingEstimateMode to none on editEstimateSuccess', () => {
    const state = {
      estimateList: [{ id: 'test', projectId: 'project-id'}],
      pendingEstimate: {},
      pendingEstimateMode: PendingEstimateMode.Create,
      isSpinnerVisible: true,
    };

    const result = reducer(<any>state, EstimateActions.editEstimateSuccess({ estimate: <any>{ id: 'test', projectId: 'project-id'} }));

    expect(result.isSpinnerVisible).toEqual(false);
    expect(result.pendingEstimate).toEqual(null);
    expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.None);
  });

  [
    { initialState: false, currentState: true },
    { initialState: true, currentState: false },
  ].forEach((testCase) => {
      it('should set hasEstimatesWithoutProject on setHasEstimatesWithoutProject', () => {
      const state = {
        hasEstimatesWithoutProject: testCase.initialState
      };

      const result = reducer(
        <any>state,
        HcuiEstimateActions.setHasEstimatesWithoutProject({
          hasEstimatesWithoutProject: testCase.currentState
        })
      );

      expect(result.hasEstimatesWithoutProject).toEqual(testCase.currentState);
    });
  });

  it('should set duplicateEstimateInformation to undefined and start the spinner on duplicateEstimate', () => {
    const initialState = {
      duplicateEstimateInformation: { success: true },
      isSpinnerVisible: false,
    };

    const result = reducer(<any>initialState, HcuiEstimateActions.duplicateEstimate({ estimateIdToCopyFrom: '' , estimate: <any>{ id: 'test' }, isNewProject: false }));

    expect(result.duplicateEstimateInformation).toBeUndefined();
    expect(result.isSpinnerVisible).toEqual(true);
  });

  it('should set duplicateEstimateInformation with success on true and the estimate, set selectedId and stop the spinner on duplicateEstimateSuccess', () => {
    const initialState = {
      estimateList: [{ id: 'test', projectId: 'project-id'}],
      selectedId:"",
      isSpinnerVisible: true,
      duplicateEstimateInformation: null,
    };

    const estimate: Estimate = <any>{
      id: 'estimate-1'
    };

    const result = reducer(<any>initialState, HcuiEstimateActions.duplicateEstimateSuccess({ estimate: estimate }));

    expect(result.duplicateEstimateInformation).toEqual({ success: true, estimate: estimate });
    expect(result.estimateList).toContain(estimate);
    expect(result.selectedId).toEqual(estimate.id);
    expect(result.isSpinnerVisible).toEqual(false);
  });

  it('should stop the spinner and set duplicateEstimateInformation with success on false and the error message on duplicateEstimateFailed', () => {
    const initialState = {
      duplicateEstimateInformation: null,
      isSpinnerVisible: true,
    };

    const result = reducer(<any>initialState, HcuiEstimateActions.duplicateEstimateFailed({ errorMessage: 'unknown' }));

    expect(result.duplicateEstimateInformation).toEqual({ success: false, errorMessage: 'unknown' });
    expect(result.isSpinnerVisible).toEqual(false);
  });
});
