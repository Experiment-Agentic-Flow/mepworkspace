import {
  EstimatesLoaded,
  EstimateFirstDrawingLoaded,
  LoadEstimateSuccess,
  SelectPhysicalDrawing,
  ThumbNailsLoaded,
  EditEstimateError,
  LoadEstimate,
  EstimateEdited,
  EstimateCreated,
  EstimateSelected,
  EstimateDuplicated,
  LoadEstimates,
  EstimateDeleted,
  ChangeLaborSavingStatus,
  ClearSelectedEstimate,
  EstimatesUpdated,
  CreateEstimate,
  EstimateCreateError,
  EditEstimate,
  DeleteAllEstimatesForProject,
  DeleteAllEstimatesForProjectSuccess,
  DeleteAllEstimatesForProjectError,
} from './estimates.actions';
import { EstimatesState, initialStateEst, estimatesReducer } from './estimates.reducer';
import { MeasurementSystem, Estimate, draft } from '../models';
import { LaborUnits, DuplicateEstimateViewModel } from './../models/estimate';
import { Currency } from '@hcworkspace/utils-common';
import { ROUTER_NAVIGATED } from '@ngrx/router-store';
import { DiscriminatorIndustry, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';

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
      const action = new EstimatesLoaded(estimates);
      const result: EstimatesState = estimatesReducer(initialStateEst, action);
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
      const action = new EstimatesUpdated(estimates);
      const result: EstimatesState = estimatesReducer(initialStateEst, action);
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

    const action = new EstimatesLoaded(estimates);
    const result: EstimatesState = estimatesReducer(initialStateEst, action);
    expect(result.loaded).toBe(true);
    expect(result.estimateList.length).toBe(2);

    const drawData = [
      { estimateId: 'PRODUCT-AAA', rotation: 0, thumbnailPath: 'a' },
      { estimateId: 'PRODUCT-BBB', rotation: 0, thumbnailPath: 'b' },
    ];
    const nextAction = new ThumbNailsLoaded(<any>drawData);

    const nextResult = estimatesReducer(result, nextAction);

    expect(nextResult.estimateList[0].firstDrawingThumbUri).toBe('a');
    expect(nextResult.estimateList[1].firstDrawingThumbUri).toBe('b');
  });

  describe('SelectPhysicalDrawing', () => {
    it('SelectDrawing - should set the selectedId', () => {
      const state = <any>{ selectedPhysicalDrawingId: null };
      const result = estimatesReducer(<any>state, new SelectPhysicalDrawing('drawing-id'));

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
        new EstimateFirstDrawingLoaded({
          estimateId: 'estimate-2',
          thumbnailPath: 'http://www.example.com/image.jpg',
          rotation: 0,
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
        new EstimateFirstDrawingLoaded({ estimateId: 'estimate-2', thumbnailPath: null, rotation: 0 })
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
      const result = estimatesReducer(initialStateEst, action);

      expect(result).toBe(initialStateEst);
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
        new LoadEstimateSuccess(<any>{
          id: 'estimate-id-1',
          name: 'latest-estimate-1',
          physicalDrawings: [
            { id: '1', name: 'Test Drawing 1', code: '1234' },
            { id: '2', name: 'Test Drawing 2', code: '456' },
            { id: '3', name: 'Test Drawing 3', code: '678' },
          ],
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

  it('should set estimateLaborChangeSaving to false, isSpinnerVisible to false and isActionResultSuccessfull to false on EditEstimateError', () => {
    const previousState = <any>{
      estimateLaborChangeSaving: true,
    };

    const result = estimatesReducer(previousState, new EditEstimateError('error'));

    expect(result.estimateLaborChangeSaving).toEqual(false);
    expect(result.isSpinnerVisible).toEqual(false);
    expect(result.isActionResultSuccessfull).toEqual(false);
  });

  it('should set selectedEstimateLoaded to false on LoadEstimate', () => {
    const state = {
      estimateList: [
        { id: 'id1', name: 'estimate1' },
        { id: 'id2', name: 'estimate2' },
      ],
      selectedEstimateLoaded: true,
    };

    const result = estimatesReducer(<any>state, new LoadEstimate('id1'));

    expect(result.estimateList).toEqual(
      jasmine.arrayContaining(<Estimate[]>[
        { id: 'id1', name: 'estimate1' },
        { id: 'id2', name: 'estimate2' },
      ])
    );
    expect(result.selectedEstimateLoaded).toBeFalsy();
  });

  it('should update estimate and set isSpinnerVisible to false and isActionResultSuccessfull to true on EstimateEdited', () => {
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

    const result = estimatesReducer(<any>state, new EstimateEdited(updatedEstimate));

    expect(result.estimateList).toEqual(jasmine.arrayContaining(<Estimate[]>[updatedEstimate]));
    expect(result.isSpinnerVisible).toBeFalsy();
    expect(result.isActionResultSuccessfull).toBeTruthy();
  });

  it('should set selectedPhysicalDrawingId to null and isSpinnerVisible to false, isActionResultSuccessfull to true on EstimateCreated', () => {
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

    const result = estimatesReducer(<any>state, new EstimateCreated(estimate));

    expect(result.selectedPhysicalDrawingId).toBeNull();
    expect(result.isSpinnerVisible).toBeFalsy();
    expect(result.isActionResultSuccessfull).toBeTruthy();
  });

  it('should set selectedPhysicalDrawingId to null on EstimateSelected', () => {
    const state = {
      estimateList: [{ id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour }],
    };

    const result = estimatesReducer(<any>state, new EstimateSelected('id1'));

    expect(result.selectedPhysicalDrawingId).toBeNull();
  });

  it('should set selectedId to duplicated estimate id on EstimateDuplicated', () => {
    const state = {
      estimateList: [{ id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour }],
    };

    const estimate = createEstimates(
      'id2',
      'newEstimate',
      false,
      MeasurementSystem.UsScale,
      'projectId',
      'estimateid',
      'estimatorname',
      new Date(),
      LaborUnits.TrimbleLabor
    );
    const estimateViewModel: DuplicateEstimateViewModel = {
      originalId: 'id1',
      dueDate: null,
      estimatorName: 'name',
      name: 'estimate1',
      scheduleItems: false,
      systems: false,
      closeout: false,
      laborColumn: false,
      duplicate: false,
      scheduleItemsFlagSet: false,
      isMCaaAuthenticated: false,
      contentLanguage: 'en',
    };

    const result = estimatesReducer(<any>state, new EstimateDuplicated(estimateViewModel, estimate));

    expect(result.selectedId).toBe(estimate.id);
  });

  it('should set loaded to false and isSpinnerVisible to false on LoadEstimates', () => {
    const state = {
      estimateList: [{ id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour }],
    };

    const isNewEstimatesFeatureEnabled = false;
    const result = estimatesReducer(<any>state, new LoadEstimates(isNewEstimatesFeatureEnabled));

    expect(result.loaded).toBeFalsy();
    expect(result.isSpinnerVisible).toBeFalsy();
  });

  it('should set estimateLaborChangeSaving to false on LoadEstimates', () => {
    const state = {
      estimateLaborChangeSaving: true,
    };

    const isNewEstimatesFeatureEnabled = false;
    const result = estimatesReducer(<any>state, new LoadEstimates(isNewEstimatesFeatureEnabled));

    expect(result.estimateLaborChangeSaving).toBeFalsy();
  });

  it('should set selectedId to null on EstimateDeleted', () => {
    const state = {
      estimateList: [
        { id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour },
        { id: 'id2', name: 'estimate2', laborUnits: LaborUnits.CHLabour },
      ],
    };

    const result = estimatesReducer(<any>state, new EstimateDeleted('id1'));

    expect(result.selectedId).toBeNull();
  });

  it('should set selectedId to null and selectedEstimateLoaded to false on ClearSelectedEstimate ', () => {
    const previousState = <any>{
      selectedId: '123456',
      selectedEstimateLoaded: true,
    };

    const result = estimatesReducer(previousState, new ClearSelectedEstimate());

    expect(result.selectedId).toEqual(null);
    expect(result.selectedEstimateLoaded).toEqual(false);
  });

  it('should set estimateLaborChangeSaving on ChangeLaborStatus action', () => {
    const state = {
      estimateLaborChangeSaving: false,
    };

    const result = estimatesReducer(<any>state, new ChangeLaborSavingStatus(true));

    expect(result.estimateLaborChangeSaving).toBeTruthy();
  });

  it('should set isSpinnerVisible to true, isActionResultSuccessfull=false on CreateEstimate action', () => {
    const state = {
      isSpinnerVisible: true,
    };

    const result = estimatesReducer(
      <any>state,
      new CreateEstimate(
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
        false,
        false
      )
    );

    expect(result.isSpinnerVisible).toBeTruthy();
    expect(result.isActionResultSuccessfull).toBeFalsy();
  });

  it('should set isSpinnerVisible to true and isActionResultSuccessfull to false on EditEstimate action', () => {
    const state = {
      isSpinnerVisible: false,
      isActionResultSuccessfull: false,
    };

    const result = estimatesReducer(
      <any>state,
      new EditEstimate(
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
        false,
        false
      )
    );

    expect(result.isSpinnerVisible).toBeTruthy();
    expect(result.isActionResultSuccessfull).toBeFalsy();
  });

  it('should set isSpinnerVisible to false, isActionResultSuccessfull=false on EstimateCreateError action', () => {
    const state = {
      isSpinnerVisible: true,
    };

    const result = estimatesReducer(<any>state, new EstimateCreateError('error'));

    expect(result.isSpinnerVisible).toBeFalsy();
    expect(result.isActionResultSuccessfull).toBeFalsy();
  });

  it('should set estimatesForProjectStatus to success and remove all estimates where the project id is the same as passed in on DeleteAllEstimatesForProjectSuccess', () => {
    const state = {
      estimateList: [
        { id: 'id1', name: 'estimate1', projectId: null, laborUnits: LaborUnits.UKLabour },
        { id: 'id2', name: 'estimate2', projectId: "Proj_2", laborUnits: LaborUnits.CHLabour },
        { id: 'id1', name: 'estimate1', projectId: "proj_1", laborUnits: LaborUnits.UKLabour },
        { id: 'id2', name: 'estimate2', projectId: "proj_1", laborUnits: LaborUnits.CHLabour },
      ],
      estimatesForProjectStatus: undefined
    };

    const result = estimatesReducer(<any>state, new DeleteAllEstimatesForProjectSuccess('proj_1'));

    expect(result.estimateList).toEqual(<any>[
      { id: 'id1', name: 'estimate1', projectId: null, laborUnits: LaborUnits.UKLabour },
      { id: 'id2', name: 'estimate2', projectId: "Proj_2", laborUnits: LaborUnits.CHLabour }])
    expect(result.estimatesForProjectStatus).toEqual(ProjectStatus.DeleteAllEstimatesForProjectSuccess);
  });

  it('should set estimatesForProjectStatus to fail on DeleteAllEstimatesForProjectError', () => {
    const state = {
      estimatesForProjectStatus: undefined
    };

    const result = estimatesReducer(<any>state, new DeleteAllEstimatesForProjectError(null));

    expect(result.estimatesForProjectStatus).toEqual(ProjectStatus.DeleteAllEstimatesForProjectFailed);
  });

  it('should set estimatesForProjectStatus to pending on DeleteAllEstimatesForProject', () => {
    const state = {
      estimatesForProjectStatus: undefined
    };

    const result = estimatesReducer(<any>state, new DeleteAllEstimatesForProject("proj_123"));

    expect(result.estimatesForProjectStatus).toEqual(ProjectStatus.DeleteAllEstimatesForProjectPending);
  });

  
});
