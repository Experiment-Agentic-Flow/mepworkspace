import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  Estimate,
  MeasurementSystem,
  DRAFT,
  SubJob,
  EstimateWithCustomerId,
  LaborUnits,
  EstimateInfo,
} from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';

import * as EstimateActions from './estimates.actions';
import { EstimatesState, initialState, reducer } from './estimates.reducer';

describe('Estimates Reducer', () => {
  const getEstimatesId = (it) => it['id'];
  let createEstimates;
  let createEstimatesInfo;

  beforeEach(() => {
    createEstimates = (
      id: string, //uniqueid
      name: string,
      isDeleted: boolean,
      measurementSystem: MeasurementSystem,
      estimateid: string,
      estimatorName: string,
      laborUnits: LaborUnits,
      dueDate: Date,
      isModelBased: boolean = true
    ): Estimate => ({
      id,
      name: name || `name-${id}`,
      isDeleted: isDeleted,
      measurementSystem: measurementSystem,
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
      status: DRAFT,
      contentLanguage: 'en',
      isModelBased: isModelBased,
      projectId: undefined,
    });

    createEstimatesInfo = (
      id: string, //uniqueid
      name: string
    ): EstimateInfo => ({
      id,
      name: name || `name-${id}`,
    });
  });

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
        new Date()
      );

      const oldState = {
        ...initialState,
        loadedEstimates: [estimate],
      };

      delete oldState.allEstimatesInfo;

      const newState = reducer(oldState, action);

      expect(newState.allEstimatesInfo).toEqual([]);
      expect(newState.loadedEstimates).toEqual([estimate]);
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
          'estimateid',
          'estimatorname',
          new Date()
        ),
        createEstimates(
          'PRODUCT-BBB',
          'name',
          false,
          MeasurementSystem.MetricScale,
          'estimateid',
          'estimatorname',
          new Date()
        ),
      ];
      const action = EstimateActions.loadEstimatesSuccess({ estimates });
      const result: EstimatesState = reducer(initialState, action);
      const selId: string = getEstimatesId(result.loadedEstimates[1]);

      expect(result.loaded).toBe(true);
      expect(result.loadedEstimates.length).toBe(2);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('should return set the list of known EstimatesInfo', () => {
      const estimates = [
        createEstimatesInfo(
          'PRODUCT-AAA',
          'name',
          'projectId'
        ),
        createEstimatesInfo(
          'PRODUCT-BBB',
          'name',
          'projectId'
        ),
      ];

      const action = EstimateActions.loadEstimatesInfoSuccess({ estimates });
      const result: EstimatesState = reducer(initialState, action);
      const selId: string = getEstimatesId(result.allEstimatesInfo[1]);

      expect(result.loaded).toBe(true);
      expect(result.allEstimatesInfo.length).toBe(2);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('should return set the list of updated Estimates', () => {
      const estimates = [
        createEstimates(
          'PRODUCT-AAA',
          'name',
          false,
          MeasurementSystem.UsScale,
          'estimateid',
          'estimatorname',
          new Date()
        ),
        createEstimates(
          'PRODUCT-BBB',
          'name',
          false,
          MeasurementSystem.MetricScale,
          'estimateid',
          'estimatorname',
          new Date()
        ),
      ];
      const action = EstimateActions.updateEstimates({ updatedEstimates: estimates });
      const result: EstimatesState = reducer(initialState, action);
      const selId: string = getEstimatesId(result.loadedEstimates[1]);

      expect(result.loadedEstimates.length).toBe(2);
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
        'estimateid',
        'estimatorname',
        new Date()
      ),
      createEstimates(
        'PRODUCT-BBB',
        'name',
        false,
        MeasurementSystem.MetricScale,
        'estimateid',
        'estimatorname',
        new Date()
      ),
    ];

    const action = EstimateActions.loadEstimatesSuccess({ estimates });
    const result: EstimatesState = reducer(initialState, action);
    expect(result.loaded).toBe(true);
    expect(result.loadedEstimates.length).toBe(2);

    const drawData = [
      { estimateId: 'PRODUCT-AAA', rotation: 0, thumbnailPath: 'a' },
      { estimateId: 'PRODUCT-BBB', rotation: 0, thumbnailPath: 'b' },
    ];
    const nextAction = EstimateActions.loadThumbNailsSuccess({ drawingViews: <any>drawData });

    const nextResult = reducer(result, nextAction);

    expect(nextResult.loadedEstimates[0].firstDrawingThumbUri).toBe('a');
    expect(nextResult.loadedEstimates[1].firstDrawingThumbUri).toBe('b');
  });
  it('should not copy drawing data to estimate when  the estimate is not in the list', () => {
    const estimates = [
      createEstimates(
        'PRODUCT-AAA',
        'name',
        false,
        MeasurementSystem.UsScale,
        'estimateid',
        'estimatorname',
        new Date()
      ),
      createEstimates(
        'PRODUCT-BBB',
        'name',
        false,
        MeasurementSystem.MetricScale,
        'estimateid',
        'estimatorname',
        new Date()
      ),
    ];

    const action = EstimateActions.loadEstimatesSuccess({ estimates });
    const result: EstimatesState = reducer(initialState, action);
    expect(result.loaded).toBe(true);
    expect(result.loadedEstimates.length).toBe(2);

    const drawData = [
      { estimateId: 'PRODUCT-AAA1', rotation: 0, thumbnailPath: 'a' },
      { estimateId: 'PRODUCT-BBB1', rotation: 0, thumbnailPath: 'b' },
    ];
    const nextAction = EstimateActions.loadThumbNailsSuccess({ drawingViews: <any>drawData });

    const nextResult = reducer(result, nextAction);

    expect(nextResult.loadedEstimates[0].firstDrawingThumbUri).not.toBe('a');
    expect(nextResult.loadedEstimates[1].firstDrawingThumbUri).not.toBe('b');
  });

  describe('SelectPhysicalDrawing', () => {
    it('SelectDrawing - should set the selectedId', () => {
      const state = <any>{ selectedPhysicalDrawingId: null };
      const result = reducer(<any>state, EstimateActions.selectPhysicalDrawing({ drawingId: 'drawing-id' }));
      expect(result).toEqual(<any>{
        selectedPhysicalDrawingId: 'drawing-id',
      });
    });
  });

  describe('EstimateFirstDrawingLoaded', () => {
    it('should set the firstDrawingThumbUri on the correct estimate', () => {
      const state: EstimatesState = <any>{
        loadedEstimates: [{ id: 'estimate-1' }, { id: 'estimate-2' }, { id: 'estimate-3' }, { id: 'estimate-4' }],
      };

      const result = reducer(
        state,
        EstimateActions.loadEstimateFirstDrawingSuccess({
          drawing: {
            estimateId: 'estimate-2',
            thumbnailPath: 'http://www.example.com/image.jpg',
            rotation: 0,
          },
        })
      );

      expect(result.loadedEstimates.length).toBe(4);
      expect(result.loadedEstimates).toEqual(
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
        loadedEstimates: [
          { id: 'estimate-1' },
          { id: 'estimate-2', firstDrawingThumbUri: 'http://www.example.com/image.jpg', firstDrawingRotation: 0 },
          { id: 'estimate-3' },
          { id: 'estimate-4' },
        ],
      };

      const result = reducer(
        state,
        EstimateActions.loadEstimateFirstDrawingSuccess({
          drawing: { estimateId: 'estimate-2', thumbnailPath: null, rotation: 0 },
        })
      );

      expect(result.loadedEstimates.length).toBe(4);
      expect(result.loadedEstimates).toEqual(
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
      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

  describe('LoadEstimateSuccess', () => {
    it('should replace the existing estimate', () => {
      const state = {
        loadedEstimates: [
          { id: 'estimate-id-1', name: 'existing-estimate-1' },
          { id: 'estimate-id-2', name: 'existing-estimate-2' },
        ],
      };
      const result = reducer(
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

      expect(result.loadedEstimates).toEqual(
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

    it('should set loadedEstimate with the loaded estimate', () => {
      const previousState = <EstimatesState>{
        loadedEstimates: [
          { id: 'id1', name: 'estimate1' },
          { id: 'id2', name: 'estimate2' },
        ],
        loadedEstimate: null,
      };
      const loadedEstimate = {
        id: 'estimate-id-1',
        name: 'latest-estimate-1',
      } as Estimate;
      const result = reducer(
        previousState,
        EstimateActions.loadEstimateSuccess({
          estimate: loadedEstimate,
        })
      );

      expect(result.loadedEstimate).toEqual(loadedEstimate);
    });
  });

  describe('unloadEstimate', () => {
    it('should set loadedEstimate to null', () => {
      const previousState = <EstimatesState>{
        loadedEstimate: {
          id: 'estimate-id-1',
          name: 'latest-estimate-1',
        } as Estimate,
      };
      const result = reducer(previousState, EstimateActions.unloadEstimate());

      expect(result.loadedEstimate).toBeNull;
    });
  });

  it('should set estimateLaborChangeSaving to false, isSpinnerVisible to false and isActionResultSuccessfull to false on editEstimateFailure', () => {
    const previousState = <any>{
      estimateLaborChangeSaving: true,
    };

    const result = reducer(previousState, EstimateActions.editEstimateFailure({ error: 'error' }));

    expect(result.estimateLaborChangeSaving).toEqual(false);
    expect(result.isSpinnerVisible).toEqual(false);
    expect(result.isActionResultSuccessfull).toEqual(false);
  });

  it('should set selectedEstimateLoaded to false on loadEstimate', () => {
    const state = {
      loadedEstimates: [
        { id: 'id1', name: 'estimate1' },
        { id: 'id2', name: 'estimate2' },
      ],
      selectedEstimateLoaded: true,
    };

    const result = reducer(<any>state, EstimateActions.loadEstimate({ id: 'id1' }));

    expect(result.loadedEstimates).toEqual(
      jasmine.arrayContaining(<Estimate[]>[
        { id: 'id1', name: 'estimate1' },
        { id: 'id2', name: 'estimate2' },
      ])
    );
    expect(result.selectedEstimateLoaded).toBeFalsy();
  });

  describe('on editEstimateSuccess', () => {
    it('should remove estimate from the list if removeFromActiveEstimates is set to true and set isSpinnerVisible to false and isActionResultSuccessful to true', () => {
      const state = {
        loadedEstimates: [
          { id: 'id1', name: 'estimate1', projectId: 'project-id' },
          { id: 'id2', name: 'estimate2', projectId: 'project-id' },
        ],
      };

      const updatedEstimate = createEstimates(
        'id1',
        'newEstimate',
        false,
        MeasurementSystem.UsScale,
        'estimateid',
        'estimatorname',
        new Date()
      );
      updatedEstimate.projectId = 'new-project-id';

      const result = reducer(
        <any>state,
        EstimateActions.editEstimateSuccess({ estimate: updatedEstimate, removeFromActiveEstimates: true })
      );

      expect(result.loadedEstimates).not.toEqual(jasmine.arrayContaining(<Estimate[]>[updatedEstimate]));
      expect(result.loadedEstimates.length).toEqual(1);
      expect(result.isSpinnerVisible).toBeFalsy();
      expect(result.isActionResultSuccessfull).toBeTruthy();
    });

    it('should not remove the estimate from the active estimates list if removeFromActiveEstimates is false', () => {
      const state = {
        loadedEstimates: [
          { id: 'id1', name: 'estimate1', projectId: 'project-id' },
          { id: 'id2', name: 'estimate2', projectId: 'project-id' },
        ],
      };

      const updatedEstimate = createEstimates(
        'id1',
        'newEstimate',
        false,
        MeasurementSystem.UsScale,
        'estimateid',
        'estimatorname',
        new Date()
      );
      updatedEstimate.projectId = 'new-project-id';

      const result = reducer(
        <any>state,
        EstimateActions.editEstimateSuccess({ estimate: updatedEstimate, removeFromActiveEstimates: false })
      );

      expect(result.loadedEstimates).toEqual(jasmine.arrayContaining(<Estimate[]>[updatedEstimate]));
      expect(result.loadedEstimates.length).toEqual(2);
    });

    it('should reset pending update for edited estimate', () => {
      const state = {
        loadedEstimates: [{ id: 'estimate-id', name: 'estimate1', projectId: 'project-id' }],
        pendingUpdate: { estimateId: 'estimate-id' },
      } as EstimatesState;

      const result = reducer(
        state,
        EstimateActions.editEstimateSuccess({ estimate: { id: 'estimate-id', projectId: 'project-id' } as Estimate })
      );

      expect(result.pendingUpdate).toEqual(null);
    });

    it('should NOT reset pending update for different edited estimate', () => {
      const state = {
        loadedEstimates: [{ id: 'estimate-id', name: 'estimate1', projectId: 'project-id' }],
        pendingUpdate: { estimateId: 'not-estimate-id' },
      } as EstimatesState;

      const result = reducer(
        state,
        EstimateActions.editEstimateSuccess({ estimate: { id: 'estimate-id', projectId: 'project-id' } as Estimate })
      );

      expect(result.pendingUpdate).toEqual({ estimateId: 'not-estimate-id' });
    });

    it('should set loadedEstimate to null', () => {
      const previousState = <EstimatesState>{
        loadedEstimates: [{ id: 'estimate-id', name: 'estimate1', projectId: 'project-id' }],
        loadedEstimate: {
          id: 'estimate-id-1',
          name: 'latest-estimate-1',
        } as Estimate,
      };
      const result = reducer(
        previousState,
        EstimateActions.editEstimateSuccess({ estimate: { id: 'estimate-id', projectId: 'project-id' } as Estimate })
      );

      expect(result.loadedEstimate).toBeNull;
    });
  });

  it('should set selectedPhysicalDrawingId to null and isSpinnerVisible to false, isActionResultSuccessfull to true on createEstimateSuccess', () => {
    const state = {
      loadedEstimates: [{ id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour }],
    };

    const estimate = createEstimates(
      'id1',
      'newEstimate',
      false,
      MeasurementSystem.UsScale,
      'estimateid',
      'estimatorname',
      new Date(),
      LaborUnits.TrimbleLabor
    );

    const result = reducer(<any>state, EstimateActions.createEstimateSuccess({ estimate }));

    expect(result.selectedPhysicalDrawingId).toBeNull();
    expect(result.isSpinnerVisible).toBeFalsy();
    expect(result.isActionResultSuccessfull).toBeTruthy();
  });

  it('should set selectedPhysicalDrawingId and selectedSubJob to null on selectEstimate', () => {
    const state = {
      loadedEstimates: [{ id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour }],
    };

    const result = reducer(<any>state, EstimateActions.selectEstimate({ id: 'id1' }));

    expect(result.selectedPhysicalDrawingId).toBeNull();
    expect(result.selectedSubJob).toBeNull();
  });

  describe('selectNextEstimate', () => {
    it('should do nothing if next estimate is not set', () => {
      const state = {
        nextEstimate: null,
        loadedEstimates: [],
        loaded: false,
        selectedEstimateLoaded: false,
        selectedId: null,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.selectNextEstimate());

      expect(result).toBe(state);
    });

    it('should select next estimate and insert it into the list if not already loaded', () => {
      const nextEstimate = { id: 'next-id' } as Estimate;
      const state = {
        nextEstimate,
        loadedEstimates: [],
        loaded: false,
        selectedEstimateLoaded: false,
        selectedId: null,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.selectNextEstimate());

      expect(result.loadedEstimates).toEqual([nextEstimate]);

      expect(result.nextEstimate).toBeFalsy();
      expect(result.loaded).toBe(true);
      expect(result.selectedEstimateLoaded).toBe(true);
    });

    it('should select next estimate and replace it in the list if already loaded', () => {
      const anotherEstimate = { id: 'not-next-id', name: 'Another Name' } as Estimate;
      const nextEstimate = { id: 'next-id', name: 'Next Name' } as Estimate;
      const state = {
        nextEstimate,
        loadedEstimates: [{ ...anotherEstimate }, { id: 'next-id', name: 'Existing Next Name' }],
        loaded: false,
        selectedEstimateLoaded: false,
        selectedId: null,
      } as EstimatesState;

      const result = reducer(state, EstimateActions.selectNextEstimate());

      expect(result.loadedEstimates).toEqual([anotherEstimate, nextEstimate]);

      expect(result.nextEstimate).toBeFalsy();
      expect(result.loaded).toBe(true);
      expect(result.selectedEstimateLoaded).toBe(true);
    });

    it('should apply pending update to next estimate and rename an existing subJob', () => {
      const anotherEstimate = { id: 'not-next-id', name: 'Another Name' } as Estimate;
      const nextEstimate = {
        id: 'next-id',
        name: 'Next Name',
        subJobs: [{ id: 'existing-subJob-id', name: 'Updated SubJob Name' }],
      } as Estimate;
      const state = {
        nextEstimate,
        loadedEstimates: [{ ...anotherEstimate }, { id: 'next-id', name: 'Existing Next Name' }],
        loaded: false,
        selectedEstimateLoaded: false,
        selectedId: null,
        pendingUpdate: {
          estimateId: 'next-id',
          subJobs: [
            { id: 'subJob-id', name: 'SubJob Name' },
            { id: 'existing-subJob-id', name: 'Renamed SubJob' },
          ],
          systemOfMeasurement: MeasurementSystem.MetricScale,
          industry: null,
        },
      } as EstimatesState;

      const expectedNextEstimate = {
        id: 'next-id',
        name: 'Next Name',
        measurementSystem: MeasurementSystem.MetricScale,
        industry: null,
        subJobs: [
          { id: 'existing-subJob-id', name: 'Renamed SubJob' },
          { id: 'subJob-id', name: 'SubJob Name' },
        ],
      } as Estimate;
      const result = reducer(state, EstimateActions.selectNextEstimate());

      expect(result.loadedEstimates).toEqual([anotherEstimate, expectedNextEstimate]);
    });

    it('should apply pending update to next estimate and insert subJob', () => {
      const anotherEstimate = { id: 'not-next-id', name: 'Another Name' } as Estimate;
      const nextEstimate = {
        id: 'next-id',
        name: 'Next Name',
      } as Estimate;
      const state = {
        nextEstimate,
        loadedEstimates: [{ ...anotherEstimate }, { id: 'next-id', name: 'Existing Next Name' }],
        loaded: false,
        selectedEstimateLoaded: false,
        selectedId: null,
        pendingUpdate: {
          estimateId: 'next-id',
          subJobs: [{ id: 'subJob-id', name: 'SubJob Name' }],
        },
      } as EstimatesState;

      const expectedNextEstimate = {
        id: 'next-id',
        name: 'Next Name',
        subJobs: [{ id: 'subJob-id', name: 'SubJob Name' }],
      } as Estimate;
      const result = reducer(state, EstimateActions.selectNextEstimate());

      expect(result.loadedEstimates).toEqual([anotherEstimate, expectedNextEstimate]);
    });
  });

  it('should set estimateLaborChangeSaving to false on loadEstimates', () => {
    const state = {
      estimateLaborChangeSaving: true,
    };

    const result = reducer(<any>state, EstimateActions.loadEstimates());

    expect(result.estimateLaborChangeSaving).toBeFalsy();
  });

  it('should set estimateLaborChangeSaving to false on loadEstimatesInfo', () => {
    const state = {
      estimateLaborChangeSaving: true,
    };

    const result = reducer(<any>state, EstimateActions.loadEstimatesInfo());

    expect(result.estimateLaborChangeSaving).toBeFalsy();
  });

  it('should set selectedId to null and delete the selected estimate from loadedEstimates and allEstimatesInfo on deleteEstimateSuccess', () => {
    const state = {
      loadedEstimates: [
        { id: 'id1', name: 'estimate1', laborUnits: LaborUnits.UKLabour },
        { id: 'id2', name: 'estimate2', laborUnits: LaborUnits.CHLabour },
      ],
      allEstimatesInfo: [
        { id: 'id1', name: 'estimate1', projectId: 'project-id' },
        { id: 'id2', name: 'estimate2', projectId: 'project-id' },
      ],
    };

    const oldEstimates = [{ id: 'id2', name: 'estimate2', laborUnits: LaborUnits.CHLabour }];
    const oldEstimatesInfo = [{ id: 'id2', name: 'estimate2', projectId: 'project-id' }];

    const result = reducer(<any>state, EstimateActions.deleteEstimateSuccess({ id: 'id1' }));

    expect(result.selectedId).toBeNull();
    expect(result.loadedEstimates).toEqual(<any>oldEstimates);
    expect(result.allEstimatesInfo).toEqual(<any>oldEstimatesInfo);
  });

  it('should set selectedId to null and selectedEstimateLoaded to false on clearSelectedEstimate ', () => {
    const previousState = <any>{
      selectedId: '123456',
      selectedEstimateLoaded: true,
    };

    const result = reducer(previousState, EstimateActions.clearSelectedEstimate());

    expect(result.selectedId).toEqual(null);
    expect(result.selectedEstimateLoaded).toEqual(false);
  });

  it('should set estimateLaborChangeSaving on changeLaborSavingStatus action', () => {
    const state = {
      estimateLaborChangeSaving: false,
    };

    const result = reducer(<any>state, EstimateActions.changeLaborSavingStatus({ change: true }));

    expect(result.estimateLaborChangeSaving).toBeTruthy();
  });

  it('should set isSpinnerVisible to true, isActionResultSuccessfull=false on createEstimate action', () => {
    const state = {
      isSpinnerVisible: true,
    };

    const result = reducer(
      <any>state,
      EstimateActions.createEstimate({
        estimate: createEstimates(
          'PRODUCT-AAA',
          'name',
          false,
          MeasurementSystem.UsScale,
          'estimateid',
          'estimatorname',
          new Date()
        ),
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

    const result = reducer(
      <any>state,
      EstimateActions.editEstimate({
        estimate: createEstimates(
          'PRODUCT-AAA',
          'name',
          false,
          MeasurementSystem.UsScale,
          'estimateid',
          'estimatorname',
          new Date()
        ),
      })
    );

    expect(result.isSpinnerVisible).toBeTruthy();
    expect(result.isActionResultSuccessfull).toBeFalsy();
  });

  it('should set isSpinnerVisible to false, isActionResultSuccessfull=false on createEstimateFailure action', () => {
    const state = {
      isSpinnerVisible: true,
    };

    const result = reducer(<any>state, EstimateActions.createEstimateFailure({ error: 'error' }));

    expect(result.isSpinnerVisible).toBeFalsy();
    expect(result.isActionResultSuccessfull).toBeFalsy();
  });

  describe('on setNextSubJob', () => {
    it('should set selectedSubJob', () => {
      const state = {
        selectedSubJob: null,
      } as EstimatesState;
      const result = reducer(
        state,
        EstimateActions.setNextSubJob({ estimateId: 'estimate-id', subJob: { id: 'sub-id', name: 'Sub Name' } })
      );
      expect(result.selectedSubJob).toEqual({ id: 'sub-id', name: 'Sub Name' });
    });

    it('should create pendingUpdate with subJob if update is not already pending', () => {
      const state = {
        pendingUpdate: null,
      } as EstimatesState;
      const result = reducer(
        state,
        EstimateActions.setNextSubJob({ estimateId: 'estimate-id', subJob: { id: 'sub-id', name: 'Sub Name' } })
      );
      expect(result.pendingUpdate).toEqual({
        estimateId: 'estimate-id',
        subJobs: [{ id: 'sub-id', name: 'Sub Name' }],
      });
    });

    it('should replace pendingUpdate if for different estimate', () => {
      const state = {
        pendingUpdate: { estimateId: 'not-estimate-id' },
      } as EstimatesState;

      const result = reducer(
        state,
        EstimateActions.setNextSubJob({ estimateId: 'estimate-id', subJob: { id: 'sub-id', name: 'Sub Name' } })
      );

      expect(result.pendingUpdate).toEqual({
        estimateId: 'estimate-id',
        subJobs: [{ id: 'sub-id', name: 'Sub Name' }],
      });
    });

    it('should add to pendingUpdate if for same estimate', () => {
      const state = {
        pendingUpdate: { estimateId: 'estimate-id', subJobs: [{ id: 'other-sub-id', name: 'Other Sub Name' }] },
      } as EstimatesState;

      const result = reducer(
        state,
        EstimateActions.setNextSubJob({ estimateId: 'estimate-id', subJob: { id: 'sub-id', name: 'Sub Name' } })
      );

      expect(result.pendingUpdate).toEqual({
        estimateId: 'estimate-id',
        subJobs: [
          { id: 'other-sub-id', name: 'Other Sub Name' },
          { id: 'sub-id', name: 'Sub Name' },
        ],
      });
    });
  });

  it('should set selectSubJob to subJob on selectSubJob', () => {
    const subJob: SubJob = { id: '1', name: 'sub job 1' };
    const state = {
      selectedSubJob: { id: 'not-1', name: 'not sub job 1' },
    };

    const result = reducer(<any>state, EstimateActions.selectSubJob({ subJob }));

    expect(result.selectedSubJob).toEqual(subJob);
  });

  it('should set clearSelectedSubJob to subJob on clearSelectedSubJob', () => {
    const subJob: SubJob = { id: '1', name: 'sub job 1' };
    const state = {
      selectedSubJob: subJob,
    };

    const result = reducer(<any>state, EstimateActions.clearSelectedSubJob());

    expect(result.selectedSubJob).toBeNull();
  });

  describe('setNextEstimate', () => {
    it('should set next estimate', () => {
      const state = {
        nextSelectedEstimate: {
          id: 'id1',
          customerId: 'customerId1',
        } as EstimateWithCustomerId,
      };

      const expectedNextSelectedEstimate = {
        id: 'id2',
        customerId: 'customerId',
      } as EstimateWithCustomerId;

      const result = reducer(<any>state, EstimateActions.setNextEstimate({ estimate: expectedNextSelectedEstimate }));

      expect(result.nextEstimate).toEqual(expectedNextSelectedEstimate);
    });
  });

  describe('updateMeasurementAndIndustry', () => {
    it('should update pending with systemOfMeasurement and industry and keep existing subJobs if update is for same estimate', () => {
      const state = {
        pendingUpdate: {
          estimateId: 'id1',
          subJobs: [{ id: 'subJob-id', name: 'SubJob Name' }],
        } as EstimatesState['pendingUpdate'],
      };

      const expectedPendingUpdate = {
        estimateId: 'id1',
        subJobs: [{ id: 'subJob-id', name: 'SubJob Name' }],
        systemOfMeasurement: MeasurementSystem.UsScale,
        industry: DiscriminatorIndustry.Electrical,
      } as EstimatesState['pendingUpdate'];

      const result = reducer(
        <any>state,
        EstimateActions.updateMeasurementAndIndustry({
          estimateId: 'id1',
          systemOfMeasurement: MeasurementSystem.UsScale,
          industry: DiscriminatorIndustry.Electrical,
        })
      );

      expect(result.pendingUpdate).toEqual(expectedPendingUpdate);
    });

    it('should update pending with systemOfMeasurement and industry and discard existing subJobs if update is for an other estimate', () => {
      const state = {
        pendingUpdate: {
          estimateId: 'id1',
          subJobs: [{ id: 'subJob-id', name: 'SubJob Name' }],
          systemOfMeasurement: MeasurementSystem.MetricScale,
          industry: DiscriminatorIndustry.Mechanical,
        } as EstimatesState['pendingUpdate'],
      };

      const expectedPendingUpdate = {
        estimateId: 'other_id1',
        systemOfMeasurement: MeasurementSystem.UsScale,
        industry: DiscriminatorIndustry.Electrical,
      } as EstimatesState['pendingUpdate'];

      const result = reducer(
        <any>state,
        EstimateActions.updateMeasurementAndIndustry({
          estimateId: 'other_id1',
          systemOfMeasurement: MeasurementSystem.UsScale,
          industry: DiscriminatorIndustry.Electrical,
        })
      );

      expect(result.pendingUpdate).toEqual(expectedPendingUpdate);
    });

    it('should create pending with systemOfMeasurement and industry', () => {
      const state = {
        pendingUpdate: null,
      };

      const expectedPendingUpdate = {
        estimateId: 'id1',
        systemOfMeasurement: MeasurementSystem.UsScale,
        industry: DiscriminatorIndustry.Electrical,
      } as EstimatesState['pendingUpdate'];

      const result = reducer(
        <any>state,
        EstimateActions.updateMeasurementAndIndustry({
          estimateId: 'id1',
          systemOfMeasurement: MeasurementSystem.UsScale,
          industry: DiscriminatorIndustry.Electrical,
        })
      );

      expect(result.pendingUpdate).toEqual(expectedPendingUpdate);
    });
  });
});
