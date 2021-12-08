import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { LaborUnits } from '@hcworkspace/shared/estimates/model';
import * as HcuiEstimateActions from './estimates.actions';
import { reducer } from './estimates.reducer';

describe('HcuiEstimatesReducer', () => {
  it('should set estimatesForProjectStatus to pending on DeleteAllEstimatesForProject', () => {
    const state = {
      estimatesForProjectStatus: undefined,
    };

    const result = reducer(<any>state, HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }));

    expect(result.estimatesForProjectStatus).toEqual(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectPending);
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
    expect(result.estimatesForProjectStatus).toEqual(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess);
  });

  it('should set estimatesForProjectStatus to fail on deleteAllEstimatesForProjectFailure', () => {
    const state = {
      estimatesForProjectStatus: undefined,
    };

    const result = reducer(<any>state, HcuiEstimateActions.deleteAllEstimatesForProjectFailure({ error: null }));

    expect(result.estimatesForProjectStatus).toEqual(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectFailed);
  });
});
