import {
  HvacStandardsState,
  hvacStandardsReducer,
  reducer,
  initialState,
} from './hvac-standards.reducer';
import * as hvacStandardsActions from './hvac-standards.actions';
import { Gauge, Metal, Standard } from '@hcworkspace/shared/hvac/standards/model';

describe('HvacStandards Reducer', () => {
  const gauges: Gauge[] = [
    { 'gaugeId': 'gauge1Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
    { 'gaugeId': 'gauge2Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
  ];

  it('should set selectedShopId on shopSelectedSuccess', () => {
    const previousState: HvacStandardsState = <any>{};

    const action = hvacStandardsActions.shopSelectedSuccess({ selectedShopId: 'Shop 1' });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.selectedShopId).toEqual('Shop 1');
  });

  it('should edit metal on editMetalSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      metals: [
        { metalId: 'metalId1', name: 'Metal 1' },
        { metalId: 'metalId2', name: 'Metal 2' },
      ],
    };

    const metal = { metalId: 'metalId1', name: 'Metal 1 Edited' };

    const action = hvacStandardsActions.editMetalSuccess({ payload: metal });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    expect(result.metals.find((m) => m.metalId == 'metalId1').name).toEqual('Metal 1 Edited');
    expect(result.metals.find((m) => m.metalId == 'metalId2').name).toEqual('Metal 2');
    expect(result.metals.length).toEqual(2);
  });

  it('should add standard on createStandardSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      standards: [
        { standardId: 'standardId1', name: 'Standard 1', metalId: 'MetalId1', metalName: 'Metal 1', pressureClasses: [{name: 'pressureClass1'}] },
        { standardId: 'standardId2', name: 'Standard 2', metalId: 'MetalId2', metalName: 'Metal 2', pressureClasses: [{name: 'pressureClass2'}] },
      ],
    };

    const standard = { standardId: 'standardId3', name: 'Standard 3', metalId: 'MetalId3', metalName: 'Metal 3', pressureClasses: [{name: 'pressureClass3'}] };

    const action = hvacStandardsActions.createStandardSuccess({ standard: standard });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    expect(result.standards.length).toEqual(3);
    const newStandard = result.standards.find((m) => m.standardId == 'standardId3');
    expect(newStandard.name).toEqual('Standard 3');
    expect(newStandard.metalId).toEqual('MetalId3');
    expect(newStandard.metalName).toEqual('Metal 3');
    expect(newStandard.pressureClasses[0]).toEqual({name: 'pressureClass3'});

    // The new standard should be selected as well
    expect(result.selectedStandardId).toEqual(standard.standardId);
  });

  it('should edit standard on editStandardSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      standards: [
        { standardId: 'standardId1', name: 'Standard 1', metalId: 'MetalId1', metalName: 'Metal 1', pressureClasses: [{name: 'pressureClass1'}] },
        { standardId: 'standardId2', name: 'Standard 2', metalId: 'MetalId2', metalName: 'Metal 2', pressureClasses: [{name: 'pressureClass2'}] },
      ],
    };

    const standard = { standardId: 'standardId1', name: 'Standard 1 Edited', metalId: 'MetalId1 Edited', metalName: 'Metal 1 Edited', pressureClasses: [{name: 'pressureClass1 Edited'}] };

    const action = hvacStandardsActions.editStandardSuccess({ payload: standard });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    const standard1 = result.standards.find((m) => m.standardId == 'standardId1');
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');
    expect(standard1.name).toEqual('Standard 1 Edited');
    expect(standard1.metalId).toEqual('MetalId1 Edited');
    expect(standard1.metalName).toEqual('Metal 1 Edited');
    expect(standard1.pressureClasses[0]).toEqual({name: 'pressureClass1 Edited'});
    expect(standard2.name).toEqual('Standard 2');
    expect(standard2.metalId).toEqual('MetalId2');
    expect(standard2.metalName).toEqual('Metal 2');
    expect(standard2.pressureClasses[0]).toEqual({name: 'pressureClass2'});
    expect(result.standards.length).toEqual(2);
  });

  it('should set gauges on loadGaugesSuccess', () => {
    const previousState: HvacStandardsState = <any>{};

    const action = hvacStandardsActions.loadGaugesSuccess({ gauges });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.gauges[0].gaugeNumber).toEqual('gaugeNumber1');
    expect(result.gauges).toEqual(gauges);
  });

  it('should set metals on loadMetalsSuccess', () => {
    const previousState: HvacStandardsState = <any>{};

    const metals: Metal[] = [
      { metalId: 'metalId1', name: 'Metal 1' },
      { metalId: 'metalId2', name: 'Metal 2' },
    ];

    const action = hvacStandardsActions.loadMetalsSuccess({ metals });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.metals[0].name).toEqual('Metal 1');
    expect(result.metals).toEqual(metals);
  });

  it('should set standards on loadStandardsSuccess', () => {
    const previousState: HvacStandardsState = <any>{};

    const standards: Standard[] = [
      { standardId: 'standardId1', name: 'Standard 1', metalId: 'MetalId1', metalName: 'Metal 1', pressureClasses: [{name: 'pressureClass1'}] },
      { standardId: 'standardId2', name: 'Standard 2', metalId: 'MetalId2', metalName: 'Metal 2', pressureClasses: [{name: 'pressureClass2'}] },
  ];

    const action = hvacStandardsActions.loadStandardsSuccess({ standards });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.standards[0].name).toEqual('Standard 1');
    expect(result.standards).toEqual(standards);
  });

  it('should load standard on loadStandardSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      standards: [
        { standardId: 'standardId1', name: 'Standard 1', metalId: 'MetalId1', metalName: 'Metal 1', pressureClasses: [{name: 'pressureClass1'}] },
        { standardId: 'standardId2', name: 'Standard 2', metalId: 'MetalId2', metalName: 'Metal 2', pressureClasses: [{name: 'pressureClass2'}] },
      ],
    };

    const standard = { standardId: 'standardId1', name: 'Standard 1 Loaded', metalId: 'MetalId1 Loaded', metalName: 'Metal 1 Loaded', pressureClasses: [{name: 'pressureClass1 Loaded'}]  };

    const action = hvacStandardsActions.loadStandardSuccess({ standard: standard });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    const standard1 = result.standards.find((m) => m.standardId == 'standardId1');
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');

    expect(standard1.name).toEqual('Standard 1 Loaded');
    expect(standard1.metalId).toEqual('MetalId1 Loaded');
    expect(standard1.metalName).toEqual('Metal 1 Loaded');
    expect(standard1.pressureClasses[0]).toEqual({name: 'pressureClass1 Loaded'});
    expect(standard2.name).toEqual('Standard 2');
    expect(standard2.metalId).toEqual('MetalId2');
    expect(standard2.metalName).toEqual('Metal 2');
    expect(standard2.pressureClasses[0]).toEqual({name: 'pressureClass2'});
    expect(result.standards.length).toEqual(2);
  });

  it('should delete standard on deleteStandardSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      standards: [
        { standardId: 'standardId1', name: 'Standard 1', metalId: 'MetalId1', metalName: 'Metal 1' },
        { standardId: 'standardId2', name: 'Standard 2', metalId: 'MetalId2', metalName: 'Metal 2' },
      ],
    };

    const standardId = 'standardId1';

    const action = hvacStandardsActions.deleteStandardSuccess({ standardId });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');
    expect(standard2.name).toEqual('Standard 2');
    expect(standard2.metalId).toEqual('MetalId2');
    expect(standard2.metalName).toEqual('Metal 2');
    expect(result.standards.length).toEqual(1);
  });

  it('should reset state on deleteStandardFailure', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      standards: [
        { standardId: 'standardId1', name: 'Standard 1', metalId: 'MetalId1', metalName: 'Metal 1' },
        { standardId: 'standardId2', name: 'Standard 2', metalId: 'MetalId2', metalName: 'Metal 2' },
      ],
    };

    const action = hvacStandardsActions.deleteStandardFailure();
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    const standard1 = result.standards.find((m) => m.standardId == 'standardId1');
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');
    expect(standard1.name).toEqual('Standard 1');
    expect(standard1.metalId).toEqual('MetalId1');
    expect(standard1.metalName).toEqual('Metal 1');
    expect(standard2.name).toEqual('Standard 2');
    expect(standard2.metalId).toEqual('MetalId2');
    expect(standard2.metalName).toEqual('Metal 2');
    expect(result.standards.length).toEqual(2);
  });

  it('should set gauges on setGauges', () => {
    const previousState: HvacStandardsState = <any>{
      gauges: null,
    };

    const newGauges = gauges;

    const action = hvacStandardsActions.setGauges({ gauges: newGauges });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.gauges).toEqual(gauges);
  });

  it('should set selectedMaterialId on setSelectedMaterial', () => {
    const previousState: HvacStandardsState = <any>{
      selectedMaterialId: null,
    };

    const selectedMaterialId = 'selectedMaterialId';

    const action = hvacStandardsActions.setSelectedMaterial({ materialId: selectedMaterialId });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.selectedMaterialId).toEqual(selectedMaterialId);
  });

  it('should set selectedStandardId on setSelectedStandard', () => {
    const previousState: HvacStandardsState = <any>{
      selectedStandardId: null,
    };

    const selectedStandardId = 'selectedStandardId';

    const action = hvacStandardsActions.setSelectedStandard({ standardId: selectedStandardId });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.selectedStandardId).toEqual(selectedStandardId);
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
