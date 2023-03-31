import {
  HvacStandardsState,
  hvacStandardsReducer,
  reducer,
  initialState,
} from './hvac-standards.reducer';
import * as hvacStandardsActions from './hvac-standards.actions';
import { Gauge, Metal } from '@hcworkspace/shared/hvac/standards/model';

describe('HvacStandards Reducer', () => {
  const gauges : Gauge[] = [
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

  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
