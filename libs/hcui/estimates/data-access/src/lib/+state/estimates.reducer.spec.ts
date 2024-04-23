import { HcuiEstimate, ManageEstimatePageFrom, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateInfo, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesState, hcuiInitialState, reducer } from './estimates.reducer';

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
      managedEstimatePageFrom :null,
    };

    const result = reducer(
      <any>state,
      HcuiEstimateActions.manageEstimateWithNewProject({
        pendingEstimate: <any>{ id: 'test' },
        pendingEstimateMode: PendingEstimateMode.Create,
        managedEstimatePageFrom: ManageEstimatePageFrom.AllEstimates,
      })
    );

    expect(result.isSpinnerVisible).toEqual(true);
    expect(result.pendingEstimate).toEqual(<any>{ id: 'test' });
    expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.Create);
    expect(result.managedEstimatePageFrom).toEqual(ManageEstimatePageFrom.AllEstimates);

  });

  it('should set pendingEstimate to null, stop the spinner and pendingEstimateMode to none on createEstimateSuccess', () => {
    const state = {
      loadedEstimates: [],
      pendingEstimate: {},
      pendingEstimateMode: PendingEstimateMode.Create,
      isSpinnerVisible: true,
      allEstimatesInfo: [],
    };

    const result = reducer(<any>state, EstimateActions.createEstimateSuccess({ estimate: <any>{ id: 'test' } }));

    expect(result.isSpinnerVisible).toEqual(false);
    expect(result.pendingEstimate).toEqual(null);
    expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.None);
  });

  it('should set pendingEstimate to null, stop the spinner, pendingEstimateMode to none and managedEstimatePageFrom to null on failedProjectCreationFromManageEstimate', () => {
    const state = {
      loadedEstimates: [],
      pendingEstimate: {},
      pendingEstimateMode: PendingEstimateMode.Create,
      isSpinnerVisible: true,
      manageEstimatePageFrom : ManageEstimatePageFrom.AllEstimates,
    };

    const result = reducer(<any>state, HcuiEstimateActions.failedProjectCreationFromManageEstimate());

    expect(result.isSpinnerVisible).toEqual(false);
    expect(result.pendingEstimate).toEqual(null);
    expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.None);
    expect(result.managedEstimatePageFrom).toBeNull();
  });

  it('should set pendingEstimate to null, stop the spinner, pendingEstimateMode to none and managedEstimatePageFrom to null on editEstimateSuccess', () => {
    const state = {
      loadedEstimates: [{ id: 'test', projectId: 'project-id' }],
      pendingEstimate: {},
      pendingEstimateMode: PendingEstimateMode.Create,
      isSpinnerVisible: true,
      allEstimatesInfo: [],
      managedEstimatePageFrom : ManageEstimatePageFrom.AllEstimates,
    };

    const result = reducer(<any>state, EstimateActions.editEstimateSuccess({ estimate: <any>{ id: 'test', projectId: 'project-id' } }));

    expect(result.isSpinnerVisible).toEqual(false);
    expect(result.pendingEstimate).toEqual(null);
    expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.None);
    expect(result.managedEstimatePageFrom).toBeNull();
  });

  it('should update allEstimatesInfo list on editEstimateSuccess', () => {
    const state = {
      loadedEstimates: [
        { id: 'estimateId1', projectId: 'project-id1', name:'estimateName1' },
        { id: 'estimateId2', projectId: 'project-id2', name:'estimateName2' }
      ],
      pendingEstimate: {},
      pendingEstimateMode: PendingEstimateMode.Create,
      isSpinnerVisible: true,
      allEstimatesInfo:  [
        { id: 'estimateId1', projectId: 'project-id1', name:'estimateName1' },
        { id: 'estimateId2', projectId: 'project-id2', name:'estimateName2' }
      ],
    };

    const allEstimateInfoExpected =  [
      { id: 'estimateId1', projectId: 'project-id1', name:'estimateNameEdited' },
      { id: 'estimateId2', projectId: 'project-id2', name:'estimateName2' }
    ];

    const result = reducer(<any>state, EstimateActions.editEstimateSuccess({ estimate: <any>{ id: 'estimateId1', projectId: 'project-id1', name:'estimateNameEdited' } }));


    expect(result.allEstimatesInfo).toEqual(allEstimateInfoExpected);
  });

  [
    { initialState: false, currentState: true },
    { initialState: true, currentState: false },
  ].forEach((testCase) => {
    it('should set hasEstimatesWithoutProject on setHasEstimatesWithoutProject', () => {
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

  it('should set duplicateEstimateInformation to undefined and start the spinner on duplicateEstimate', () => {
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

  it('should set duplicateEstimateInformation with success on true and the estimate, set selectedId and stop the spinner on duplicateEstimateSuccess', () => {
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

  it('should stop the spinner and set duplicateEstimateInformation with success on false and the error message on duplicateEstimateFailed', () => {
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

  [
    { initialState: false, currentState: false },
    { initialState: true, currentState: false },
  ].forEach((testCase) => {
    it('should set loaded on loadCustomerEstimates', () => {
      const state = {
        loaded: testCase.initialState,
      };
      const allUserProjects = [
        {
          id: 'test1',
          name: 'Test 1',
        },
        {
          id: 'test2',
          name: 'Test 2',
        },
      ];
      const result = reducer(<any>state, HcuiEstimateActions.loadCustomerEstimates({ userProjects: allUserProjects }));
      expect(result.loaded).toEqual(testCase.currentState);
    });
  });

  it('should set loaded and allEstimatesInfo on loadCustomerEstimatesSuccess', () => {
    const state = {
      loaded: false,
      allEstimatesInfo: [],
    };

    const estimates = [
      {
        id: 'a',
        name: 'estimate 1',
        projectName: 'project 1',
        projectId: '231231',
        estimatorName: 'test 1',
        dueDate: new Date(),
        createdDate: new Date(),
        status: 'Draft',
      },
      {
        id: 'ab',
        name: 'estimate 2',
        projectName: 'project 2',
        projectId: '231231',
        estimatorName: 'test 2',
        dueDate: new Date(),
        createdDate: new Date(),
        status: 'Draft',
      },
      {
        id: 'abc',
        name: 'estimate 3',
        projectName: 'project 3',
        projectId: '231231',
        estimatorName: 'test 3',
        dueDate: new Date(),
        createdDate: new Date(),
        status: 'Draft',
      },
    ];
    const result = reducer(
      <any>state,
      HcuiEstimateActions.loadCustomerEstimatesSuccess({ allEstimates: estimates as EstimateInfo[] })
    );
    expect(result.allEstimatesInfo.length).toEqual(estimates.length);
  });

  it('should add new EstimateInfo to allEstimatesInfo on createEstimateSuccess', () => {
    const state = {
      loadedEstimates: [],
      pendingEstimate: {},
      pendingEstimateMode: PendingEstimateMode.Create,
      isSpinnerVisible: true,
      allEstimatesInfo: [],
    };

    const estimate = { id: 'test-id', name: 'test', projectId: 'proj_1' };

    const result = reducer(<any>state, EstimateActions.createEstimateSuccess({ estimate: <any>estimate }));

    expect(result.allEstimatesInfo).toContain(estimate);
  });

  it('should add new EstimateInfo to allEstimatesInfo on duplicateEstimateSuccess', () => {
    const state = {
      loadedEstimates: [],
      pendingEstimate: {},
      pendingEstimateMode: PendingEstimateMode.Create,
      isSpinnerVisible: true,
      allEstimatesInfo: [],
    };

    const estimate = { id: 'test-id', name: 'test', projectId: 'proj_1' };

    const result = reducer(
      <any>state,
      HcuiEstimateActions.duplicateEstimateSuccess({
        duplicateEstimateInformation: { success: true, estimate: <any>estimate },
      })
    );

    expect(result.allEstimatesInfo).toContain(estimate);
  });

  it('should set selectedEstimateLoaded to false on getEstimateData', () => {
    const expectedEstimateId = '1223';
    let state = hcuiInitialState;
    state.selectedEstimateLoaded = true;

    const action = HcuiEstimateActions.getEstimateData({ id: expectedEstimateId });
    const result = reducer(state, action);

    expect(result.selectedEstimateLoaded).toBeFalsy();
  });

  it('should set selectedEstimateLoaded to true on getEstimateDataSuccess', () => {
    const expectedEstimate = {
      id: '123'
    } as Estimate;

    const action = HcuiEstimateActions.getEstimateDataSuccess({estimate: expectedEstimate});
    const result = reducer(hcuiInitialState, action);

    expect(result.selectedEstimateLoaded).toBeTruthy();
  });

  it('should set loadedEstimates on getEstimateDataSuccess', () => {
    const expectedEstimate = {
      id: '123'
    } as Estimate;
    const expectedLoadedEstimates = [
      expectedEstimate
    ];

    const action = HcuiEstimateActions.getEstimateDataSuccess({estimate: expectedEstimate});
    const result = reducer(hcuiInitialState, action);

    expect(result.loadedEstimates).toEqual(expectedLoadedEstimates);
  });

  describe('editEstimateFromAllEstimatesPage', () => {
    it('editEstimateFromAllEstimatesPage should set isActionResultSuccessfull on false and managedEstimatePageFrom  to be AllEstimates', () => {
      const state = {
        isActionResultSuccessfull: true,
        managedEstimatePageFrom : null,
      } as HcuiEstimatesState;

      const result = reducer(state, HcuiEstimateActions.editEstimateFromAllEstimatesPage({ estimate: { id: 'test' } as Estimate}));

      expect(result.isActionResultSuccessfull).toBeFalse();
      expect(result.managedEstimatePageFrom).toEqual(ManageEstimatePageFrom.AllEstimates);
    });

    it('editEstimateFromAllEstimatesPageSuccess should set isActionResultSuccessfull true and update the allEstimatesInfo list containing all estimates after project name was added after an estimated was successfully edited', () => {
      const state = {
        isActionResultSuccessfull: false,
        managedEstimatePageFrom : ManageEstimatePageFrom.AllEstimates,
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
      } as HcuiEstimate;

      const result = reducer(
        state,
        HcuiEstimateActions.editEstimateFromAllEstimatesPageSuccess({
          estimate: actionEstimate,
        })
      );

      expect(result.allEstimatesInfo).toEqual(expectedAllEstimatesInfo);
      expect(result.isActionResultSuccessfull).toBeTrue();
      expect(result.managedEstimatePageFrom).toBeNull();
    });
  });

  describe('editEstimateSuccess', () => {
    it('should set pendingEstimate to null, stop the spinner, pendingEstimateMode to none and managedEstimatePageFrom to null on createEstimateSuccess', () => {
      const state = {
        loadedEstimates: [],
        pendingEstimate: {},
        pendingEstimateMode: PendingEstimateMode.Create,
        isSpinnerVisible: true,
        allEstimatesInfo: [],
        managedEstimatePageFrom : ManageEstimatePageFrom.AllEstimates,
      };

      const result = reducer(<any>state, EstimateActions.editEstimateSuccess({ estimate: <any>{ id: 'test' } }));

      expect(result.isSpinnerVisible).toEqual(false);
      expect(result.pendingEstimate).toEqual(null);
      expect(result.pendingEstimateMode).toEqual(PendingEstimateMode.None);
      expect(result.managedEstimatePageFrom).toBeNull();
    });
  });

  describe('manageEstimateSuccess', () => {
    it('should set managedEstimate', () => {
      const state = {
        managedEstimate: null,
      } as HcuiEstimatesState;
      const estimate = {
        id: 'estimate-id-1',
        name: 'latest-estimate-1',
      } as HcuiEstimate;

      const result = reducer(state, HcuiEstimateActions.manageEstimateSuccess({ managedEstimate: estimate }));

      expect(result.managedEstimate).toEqual(estimate);
    });
  });

  describe('clearManagedEstimate', () => {
    it('should set managedEstimate to null', () => {
      const state = {
        managedEstimate: {
          id: 'estimate-id-1',
          name: 'latest-estimate-1',
        } as HcuiEstimate,
      } as HcuiEstimatesState;

      const result = reducer(state, HcuiEstimateActions.clearManagedEstimate());

      expect(result.managedEstimate).toBeNull;
    });
  });

  describe('editEstimateFromAllEstimatesPageFailure', () => {
    it('should set isActionResultSuccessfull to false, managedEstimatePageFrom to null, estimateLaborChangeSaving to false, isSpinnerVisible  to false and isActionResultSuccessfull to false', () => {
      const state = {
        isActionResultSuccessfull: true,
        isSpinnerVisible: true,
        estimateLaborChangeSaving: true,
        managedEstimatePageFrom: ManageEstimatePageFrom.AllEstimates,
      } as HcuiEstimatesState;

      const result = reducer(state, HcuiEstimateActions.editEstimateFromAllEstimatesPageFailure({ error: 'error' }));

      expect(result.isSpinnerVisible).toBeFalsy();
      expect(result.isActionResultSuccessfull).toBeFalsy();
      expect(result.estimateLaborChangeSaving).toBeFalsy();
      expect(result.managedEstimatePageFrom).toBeNull();
    });
  });

  it('should set isSpinnerVisible to true on createEstimateWithWbs', () => {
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

  it('should set isSpinnerVisible to false on createEstimateWithWbs', () => {
    const state = {
      isSpinnerVisible: true,
    };

    const result = reducer(
      <any>state,
      HcuiEstimateActions.failedEstimateWithWbsCreation()
    );

    expect(result.isSpinnerVisible).toEqual(false);
  });
});
