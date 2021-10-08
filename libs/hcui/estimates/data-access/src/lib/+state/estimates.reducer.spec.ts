import { ROUTER_NAVIGATED } from '@ngrx/router-store';

import { DiscriminatorIndustry, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { Currency } from '@hcworkspace/utils-common';

import * as EstimateActions from './estimates.actions';
import { EstimatesState, initialState, estimatesReducer } from './estimates.reducer';
import { MeasurementSystem, Estimate, draft } from '../models';
import { LaborUnits } from './../models/estimate';

describe('Estimates Reducer', () => {
  const getEstimatesId = (it) => it['id'];
  let createEstimates;

  beforeEach(() => {
    createEstimates = (
      id: string, //uniqueid
      name: string,
      isDeleted: boolean,
      measurementSystem: MeasurementSystem,
      projectId: string,
      estimateid: string,
      estimatorName: string,
      laborUnits: LaborUnits,
      dueDate: Date,
      workBreakdownTreeList?: WorkBreakdownTree
    ): Estimate => ({
      id,
      name: name || `name-${id}`,
      isDeleted: isDeleted,
      measurementSystem: measurementSystem,
      projectId: projectId,
      estimateid: estimateid,
      estimatorName: estimatorName,
      dueDate: dueDate,
      createdDate: new Date(),
      laborUnits: laborUnits,
      priceUpdateAvailable: null,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: false,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      contentLanguage: 'en',
    });
  });

  describe('valid Estimates actions ', () => {
    it('should return set the list of known Estimates', () => {
      const estimates = [
        createEstimates(
          'PRODUCT-AAA',
          'name',
          false,
          MeasurementSystem.UsScale,
          'projectId',
          'estimateid',
          'estimatorname',
          new Date()
        ),
        createEstimates(
          'PRODUCT-BBB',
          'name',
          false,
          MeasurementSystem.MetricScale,
          'projectId',
          'estimateid',
          'estimatorname',
          new Date()
        ),
      ];
      const action = EstimateActions.loadEstimatesSuccess({ estimates });
      const result: EstimatesState = estimatesReducer(initialState, action);
      const selId: string = getEstimatesId(result.estimateList[1]);

      expect(result.loaded).toBe(true);
      expect(result.estimateList.length).toBe(2);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('should return set the list of updated Estimates', () => {
      const estimates = [
        createEstimates(
          'PRODUCT-AAA',
          'name',
          false,
          MeasurementSystem.UsScale,
          'projectId',
          'estimateid',
          'estimatorname',
          new Date(),
          [
            <WorkBreakdownTree>{
              color: 'red',
              id: 'treeId',
              name: 'WorkBreakdwon',
            },
          ]
        ),
        createEstimates(
          'PRODUCT-BBB',
          'name',
          false,
          MeasurementSystem.MetricScale,
          'projectId',
          'estimateid',
          'estimatorname',
          new Date(),
          [
            <WorkBreakdownTree>{
              color: 'red',
              id: 'treeId',
              name: 'WorkBreakdwon',
            },
          ]
        ),
      ];
      const action = EstimateActions.updateEstimates({ updatedEstimates: estimates });
      const result: EstimatesState = estimatesReducer(initialState, action);
      const selId: string = getEstimatesId(result.estimateList[1]);

      expect(result.estimateList.length).toBe(2);
      expect(selId).toBe('PRODUCT-BBB');
    });
  });

  it('should copy drawing data to estimate when thumbnail loaded', () => {
    const estimates = [
      createEstimates(
        'PRODUCT-AAA',
        'name',
        false,
        MeasurementSystem.UsScale,
        'projectId',
        'estimateid',
        'estimatorname',
        new Date()
      ),
      createEstimates(
        'PRODUCT-BBB',
        'name',
        false,
        MeasurementSystem.MetricScale,
        'projectId',
        'estimateid',
        'estimatorname',
        new Date()
      ),
    ];

    const action = EstimateActions.loadEstimatesSuccess({ estimates });
    const result: EstimatesState = estimatesReducer(initialState, action);
    expect(result.loaded).toBe(true);
    expect(result.estimateList.length).toBe(2);

    const drawData = [
      { estimateId: 'PRODUCT-AAA', rotation: 0, thumbnailPath: 'a' },
      { estimateId: 'PRODUCT-BBB', rotation: 0, thumbnailPath: 'b' },
    ];
    const nextAction = EstimateActions.loadThumbNailsSuccess({ drawingViews: <any>drawData });

    const nextResult = estimatesReducer(result, nextAction);

    expect(nextResult.estimateList[0].firstDrawingThumbUri).toBe('a');
    expect(nextResult.estimateList[1].firstDrawingThumbUri).toBe('b');
  });

  describe('SelectPhysicalDrawing', () => {
    it('SelectDrawing - should set the selectedId', () => {
      const state = <any>{ selectedPhysicalDrawingId: null };
      const result = estimatesReducer(<any>state, EstimateActions.selectPhysicalDrawing({ drawingId: 'drawing-id' }));
      expect(result).toEqual(<any>{
        selectedPhysicalDrawingId: 'drawing-id',
      });
    });
  });

  describe('ROUTER_NAVIGATED', () => {
    it('Should add the current estimates estimate setup url when the router navigates to a link which starts with /estimate-setup', () => {
      const state = <any>{ selectedId: 'selectedEstimateId', estimatesNavigationList: [] };
      const result = estimatesReducer(
        <any>state,
        <any>{
          type: ROUTER_NAVIGATED,
          payload: {
            routerState: { url: '/estimate-setup/testurl' },
          },
        }
      );

      expect(result).toEqual(<any>{
        selectedId: 'selectedEstimateId',
        estimatesNavigationList: { selectedEstimateId: '/estimate-setup/testurl' },
      });
    });

    it('Should not add the current estimates estimate setup url when the router navigates to a link which doesnt start with /estimate-setup', () => {
      const state = <any>{ selectedId: 'selectedEstimateId', estimatesNavigationList: [] };
      const result = estimatesReducer(
        <any>state,
        <any>{
          type: ROUTER_NAVIGATED,
          payload: {
            routerState: { url: '/otherStartValue/testurl' },
          },
        }
      );

      expect(result).toEqual(<any>{
        selectedId: 'selectedEstimateId',
        estimatesNavigationList: [],
      });
    });
  });

  describe('EstimateFirstDrawingLoaded', () => {
    it('should set the firstDrawingThumbUri on the correct estimate', () => {
      const state: EstimatesState = <any>{
        estimateList: [{ id: 'estimate-1' }, { id: 'estimate-2' }, { id: 'estimate-3' }, { id: 'estimate-4' }],
      };

      const result = estimatesReducer(
        state,
        EstimateActions.loadEstimateFirstDrawingSuccess({
          drawing: {
            estimateId: 'estimate-2',
            thumbnailPath: 'http://www.example.com/image.jpg',
            rotation: 0,
          },
        })
      );

      expect(result.estimateList.length).toBe(4);
      expect(result.estimateList).toEqual(
        jasmine.arrayContaining(<any[]>[
          { id: 'estimate-1' },
          { id: 'estimate-2', firstDrawingThumbUri: 'http://www.example.com/image.jpg', firstDrawingRotation: 0 },
          { id: 'estimate-3' },
          { id: 'estimate-4' },
        ])
      );
    });

    it('should set the firstDrawingThumbUri to null if payload has thumbnailPath == null', () => {
      const state: EstimatesState = <any>{
        estimateList: [
          { id: 'estimate-1' },
          { id: 'estimate-2', firstDrawingThumbUri: 'http://www.example.com/image.jpg', firstDrawingRotation: 0 },
          { id: 'estimate-3' },
          { id: 'estimate-4' },
        ],
      };

      const result = estimatesReducer(
        state,
        EstimateActions.loadEstimateFirstDrawingSuccess({
          drawing: { estimateId: 'estimate-2', thumbnailPath: null, rotation: 0 },
        })
      );

      expect(result.estimateList.length).toBe(4);
      expect(result.estimateList).toEqual(
        jasmine.arrayContaining(<any[]>[
          { id: 'estimate-1' },
          { id: 'estimate-2', firstDrawingThumbUri: null, firstDrawingRotation: 0 },
          { id: 'estimate-3' },
          { id: 'estimate-4' },
        ])
      );
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = estimatesReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

  describe('LoadEstimateSuccess', () => {
    it('should replace the existing estimate', () => {
      const state = {
        estimateList: [
          { id: 'estimate-id-1', name: 'existing-estimate-1' },
          { id: 'estimate-id-2', name: 'existing-estimate-2' },
        ],
      };
      const result = estimatesReducer(
        <any>state,
        EstimateActions.loadEstimateSuccess({
          estimate: <any>{
            id: 'estimate-id-1',
            name: 'latest-estimate-1',
            physicalDrawings: [
              { id: '1', name: 'Test Drawing 1', code: '1234' },
              { id: '2', name: 'Test Drawing 2', code: '456' },
              { id: '3', name: 'Test Drawing 3', code: '678' },
            ],
          },
        })
      );

      expect(result.estimateList).toEqual(
        jasmine.arrayContaining(<Estimate[]>[
          <any>{
            id: 'estimate-id-1',
            name: 'latest-estimate-1',
            physicalDrawings: [
              { id: '1', name: 'Test Drawing 1', code: '1234' },
              { id: '2', name: 'Test Drawing 2', code: '456' },
              { id: '3', name: 'Test Drawing 3', code: '678' },
            ],
          },
          <any>{ id: 'estimate-id-2', name: 'existing-estimate-2' },
        ])
      );
    });
  });

  it('should set estimateLaborChangeSaving to false, isSpinnerVisible to false and isActionResultSuccessfull to false on editEstimateFailure', () => {
    const previousState = <any>{
      estimateLaborChangeSaving: true,
    };

    const result = estimatesReducer(previousState, EstimateActions.editEstimateFailure({ error: 'error' }));

    expect(result.estimateLaborChangeSaving).toEqual(false);
    expect(result.isSpinnerVisible).toEqual(false);
    expect(result.isActionResultSuccessfull).toEqual(false);
  });

  it('should set selectedEstimateLoaded to false on loadEstimate', () => {
    const state = {
      estimateList: [
        { id: 'id1', name: 'estimate1' },
        { id: 'id2', name: 'estimate2' },
      ],
      selectedEstimateLoaded: true,
    };

    const result = estimatesReducer(<any>state, EstimateActions.loadEstimate({ id: 'id1' }));

    expect(result.estimateList).toEqual(
      jasmine.arrayContaining(<Estimate[]>[
        { id: 'id1', name: 'estimate1' },
        { id: 'id2', name: 'estimate2' },
      ])
    );
    expect(result.selectedEstimateLoaded).toBeFalsy();
  });

  it('should update estimate and set isSpinnerVisible to false and isActionResultSuccessfull to true on editEstimateSuccess', () => {
    const state = {
      estimateList: [
        { id: 'id1', name: 'estimate1' },
        { id: 'id2', name: 'estimate2' },
      ],
    };

    const updatedEstimate = createEstimates(
      'id1',
      'newEstimate',
      false,
      MeasurementSystem.UsScale,
      'projectId',
      'estimateid',
      'estimatorname',
      new Date()
    );

    const result = estimatesReducer(<any>state, EstimateActions.editEstimateSuccess({ estimate: updatedEstimate }));

    expect(result.estimateList).toEqual(jasmine.arrayContaining(<Estimate[]>[updatedEstimate]));
    expect(result.isSpinnerVisible).toBeFalsy();
    expect(result.isActionResultSuccessfull).toBeTruthy();
  });

  it('should set selectedPhysicalDrawingId to null and isSpinnerVisible to false, isActionResultSuccessfull to true on createEstimateSuccess', () => {
    const state = {
      estimateList: [{ id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour }],
    };

    const estimate = createEstimates(
      'id1',
      'newEstimate',
      false,
      MeasurementSystem.UsScale,
      'projectId',
      'estimateid',
      'estimatorname',
      new Date(),
      LaborUnits.TrimbleLabor
    );

    const result = estimatesReducer(<any>state, EstimateActions.createEstimateSuccess({ estimate }));

    expect(result.selectedPhysicalDrawingId).toBeNull();
    expect(result.isSpinnerVisible).toBeFalsy();
    expect(result.isActionResultSuccessfull).toBeTruthy();
  });

  it('should set selectedPhysicalDrawingId to null on selectEstimate', () => {
    const state = {
      estimateList: [{ id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour }],
    };

    const result = estimatesReducer(<any>state, EstimateActions.selectEstimate({ id: 'id1' }));

    expect(result.selectedPhysicalDrawingId).toBeNull();
  });

  it('should set estimateLaborChangeSaving to false on loadEstimates', () => {
    const state = {
      estimateLaborChangeSaving: true,
    };

    const result = estimatesReducer(<any>state, EstimateActions.loadEstimates());

    expect(result.estimateLaborChangeSaving).toBeFalsy();
  });

  it('should set selectedId to null on deleteEstimateSuccess', () => {
    const state = {
      estimateList: [
        { id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour },
        { id: 'id2', name: 'estimate2', laborUnits: LaborUnits.CHLabour },
      ],
    };

    const result = estimatesReducer(<any>state, EstimateActions.deleteEstimateSuccess({ id: 'id1' }));

    expect(result.selectedId).toBeNull();
  });

  it('should set selectedId to null and selectedEstimateLoaded to false on clearSelectedEstimate ', () => {
    const previousState = <any>{
      selectedId: '123456',
      selectedEstimateLoaded: true,
    };

    const result = estimatesReducer(previousState, EstimateActions.clearSelectedEstimate());

    expect(result.selectedId).toEqual(null);
    expect(result.selectedEstimateLoaded).toEqual(false);
  });

  it('should set estimateLaborChangeSaving on changeLaborSavingStatus action', () => {
    const state = {
      estimateLaborChangeSaving: false,
    };

    const result = estimatesReducer(<any>state, EstimateActions.changeLaborSavingStatus({ change: true }));

    expect(result.estimateLaborChangeSaving).toBeTruthy();
  });

  it('should set isSpinnerVisible to true, isActionResultSuccessfull=false on createEstimate action', () => {
    const state = {
      isSpinnerVisible: true,
    };

    const result = estimatesReducer(
      <any>state,
      EstimateActions.createEstimate({
        estimate: createEstimates(
          'PRODUCT-AAA',
          'name',
          false,
          MeasurementSystem.UsScale,
          'projectId',
          'estimateid',
          'estimatorname',
          new Date()
        ),
        featureScheduleItems: false,
      })
    );

    expect(result.isSpinnerVisible).toBeTruthy();
    expect(result.isActionResultSuccessfull).toBeFalsy();
  });

  it('should set isSpinnerVisible to true and isActionResultSuccessfull to false on editEstimate action', () => {
    const state = {
      isSpinnerVisible: false,
      isActionResultSuccessfull: false,
    };

    const result = estimatesReducer(
      <any>state,
      EstimateActions.editEstimate({
        estimate: createEstimates(
          'PRODUCT-AAA',
          'name',
          false,
          MeasurementSystem.UsScale,
          'projectId',
          'estimateid',
          'estimatorname',
          new Date()
        ),
        featureScheduleItems: false,
      })
    );

    expect(result.isSpinnerVisible).toBeTruthy();
    expect(result.isActionResultSuccessfull).toBeFalsy();
  });

  it('should set isSpinnerVisible to false, isActionResultSuccessfull=false on createEstimateFailure action', () => {
    const state = {
      isSpinnerVisible: true,
    };

    const result = estimatesReducer(<any>state, EstimateActions.createEstimateFailure({ error: 'error' }));

    expect(result.isSpinnerVisible).toBeFalsy();
    expect(result.isActionResultSuccessfull).toBeFalsy();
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

    const result = estimatesReducer(
      <any>state,
      EstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: 'proj_1' })
    );

    expect(result.estimateList).toEqual(<any>[
      { id: 'id1', name: 'estimate1', projectId: null, laborUnits: LaborUnits.UKLabour },
      { id: 'id2', name: 'estimate2', projectId: 'Proj_2', laborUnits: LaborUnits.CHLabour },
    ]);
    expect(result.estimatesForProjectStatus).toEqual(ProjectStatus.DeleteAllEstimatesForProjectSuccess);
  });

  it('should set estimatesForProjectStatus to fail on deleteAllEstimatesForProjectFailure', () => {
    const state = {
      estimatesForProjectStatus: undefined,
    };

    const result = estimatesReducer(<any>state, EstimateActions.deleteAllEstimatesForProjectFailure({ error: null }));

    expect(result.estimatesForProjectStatus).toEqual(ProjectStatus.DeleteAllEstimatesForProjectFailed);
  });

  it('should set estimatesForProjectStatus to pending on DeleteAllEstimatesForProject', () => {
    const state = {
      estimatesForProjectStatus: undefined,
    };

    const result = estimatesReducer(
      <any>state,
      EstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' })
    );

    expect(result.estimatesForProjectStatus).toEqual(ProjectStatus.DeleteAllEstimatesForProjectPending);
  });
});
