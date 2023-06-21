import {
  HvacStandardsState,
  hvacStandardsReducer,
  reducer,
  initialState,
} from './hvac-standards.reducer';
import * as hvacStandardsActions from './hvac-standards.actions';
import { Dimension, Gauge, Material, PressureClass, Shape, Standard } from '@hcworkspace/shared/hvac/standards/model';

describe('HvacStandards Reducer', () => {
  const gauges: Gauge[] = [
    { 'gaugeId': 'gauge1Id', 'materialId': 'materialId', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
    { 'gaugeId': 'gauge2Id', 'materialId': 'materialId', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
  ];

  const defaultStandards: Standard[] = [
    { standardId: 'standardId1', name: 'Standard 1', pressureClasses: [{ name: 'pressureClass 1', pressureClassId: 'pressureClassId1' }] },
    { standardId: 'standardId2', name: 'Standard 2', pressureClasses: [{ name: 'pressureClass 2', pressureClassId: 'pressureClassId2' }] },
  ];

  const defaultMaterials: Material[] = [
    { materialId: 'materialId1', name: 'Material 1' },
    { materialId: 'materialId2', name: 'Material 2' },
  ];

  const defaultDimensions: Dimension[] = [
    { dimensionId: 'dimensionId1', dimension: 10, gauge: 16, shape: Shape.Rectangular, pressureClassId: 'pressureClassId1' },
    { dimensionId: 'dimensionId2', dimension: 12, gauge: 16, shape: Shape.Rectangular, pressureClassId: 'pressureClassId1' }
  ];

  it('should set selectedShopId on shopSelectedSuccess', () => {
    const previousState: HvacStandardsState = <any>{};

    const action = hvacStandardsActions.shopSelectedSuccess({ selectedShopId: 'Shop 1' });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.selectedShopId).toEqual('Shop 1');
  });

  it('should edit material on editMaterialSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      materials: defaultMaterials,
    };

    const material = { materialId: 'materialId1', name: 'Material 1 Edited' };

    const action = hvacStandardsActions.editMaterialSuccess({ payload: material });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    expect(result.materials.find((m) => m.materialId == 'materialId1').name).toEqual('Material 1 Edited');
    expect(result.materials.find((m) => m.materialId == 'materialId2').name).toEqual('Material 2');
    expect(result.materials.length).toEqual(2);
  });

  it('should edit dimension on editDimensionSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      dimensions: defaultDimensions,
    };

    const dimension = { ...defaultDimensions[0], dimension: 1 };

    const action = hvacStandardsActions.editDimensionSuccess({ payload: dimension });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    expect(result.dimensions.find((m) => m.dimensionId == 'dimensionId1').dimension).toEqual(1);
    expect(result.dimensions.find((m) => m.dimensionId == 'dimensionId2').dimension).toEqual(12);
    expect(result.dimensions.length).toEqual(2);
  });

  it('should add standard on createStandardSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      standards: defaultStandards,
    };

    const standard: Standard = { standardId: 'standardId3', name: 'Standard 3', pressureClasses: [{ name: 'pressureClass 3', pressureClassId: 'pressureClassId3' }] };

    const action = hvacStandardsActions.createStandardSuccess({ standard: standard });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    expect(result.standards.length).toEqual(3);
    const newStandard = result.standards.find((m) => m.standardId == 'standardId3');
    expect(newStandard.name).toEqual('Standard 3');
    expect(newStandard.pressureClasses[0]).toEqual({ name: 'pressureClass 3', pressureClassId: 'pressureClassId3' });

    // The new standard should be selected as well
    expect(result.selectedStandardId).toEqual(standard.standardId);
  });

  it('should edit standard on editStandardSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      standards: defaultStandards,
    };

    const standard: Standard = { standardId: 'standardId1', name: 'Standard 1 Edited', pressureClasses: [{ name: 'pressureClass 1 Edited', pressureClassId: 'pressureClassId' }] };

    const action = hvacStandardsActions.editStandardSuccess({ payload: standard });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    const standard1 = result.standards.find((m) => m.standardId == 'standardId1');
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');
    expect(standard1.name).toEqual('Standard 1 Edited');
    expect(standard1.pressureClasses[0]).toEqual({ name: 'pressureClass 1 Edited', pressureClassId: 'pressureClassId' });
    expect(standard2.name).toEqual('Standard 2');
    expect(standard2.pressureClasses[0]).toEqual({ name: 'pressureClass 2', pressureClassId: 'pressureClassId2' });
    expect(result.standards.length).toEqual(2);
  });

  it('should set gauges on loadGaugesSuccess', () => {
    const previousState: HvacStandardsState = <any>{};

    const action = hvacStandardsActions.loadGaugesSuccess({ gauges });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.gauges[0].gaugeNumber).toEqual('gaugeNumber1');
    expect(result.gauges).toEqual(gauges);
  });

  it('should set dimensions on loadDimensionsSuccess', () => {
    const previousState: HvacStandardsState = <any>{};

    const action = hvacStandardsActions.loadDimensionsSuccess({ dimensions: defaultDimensions });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.dimensions[0].dimensionId).toEqual('dimensionId1');
    expect(result.dimensions).toEqual(defaultDimensions);
  });

  it('should set materials on loadMaterialsSuccess', () => {
    const previousState: HvacStandardsState = <any>{};

    const action = hvacStandardsActions.loadMaterialsSuccess({ materials: defaultMaterials });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.materials[0].name).toEqual('Material 1');
    expect(result.materials).toEqual(defaultMaterials);
  });

  it('should set standards on loadStandardsSuccess', () => {
    const previousState: HvacStandardsState = <any>{};

    const action = hvacStandardsActions.loadStandardsSuccess({ standards: defaultStandards });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.standards[0].name).toEqual('Standard 1');
    expect(result.standards).toEqual(defaultStandards);
  });

  it('should load standard on loadStandardSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      standards: defaultStandards,
    };

    const standard: Standard = { standardId: 'standardId1', name: 'Standard 1 Loaded', pressureClasses: [{ name: 'pressureClass 1 Loaded', pressureClassId: 'pressureClassId1' }] };

    const action = hvacStandardsActions.loadStandardSuccess({ standard: standard });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    const standard1 = result.standards.find((m) => m.standardId == 'standardId1');
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');

    expect(standard1.name).toEqual('Standard 1 Loaded');
    expect(standard1.pressureClasses[0]).toEqual({ name: 'pressureClass 1 Loaded', pressureClassId: 'pressureClassId1' });
    expect(standard2.name).toEqual('Standard 2');
    expect(standard2.pressureClasses[0]).toEqual({ name: 'pressureClass 2', pressureClassId: 'pressureClassId2' });
    expect(result.standards.length).toEqual(2);
  });

  it('should delete standard on deleteStandardSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      standards: defaultStandards,
    };

    const standardId = 'standardId1';

    const action = hvacStandardsActions.deleteStandardSuccess({ standardId });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');
    expect(standard2.name).toEqual('Standard 2');
    expect(result.standards.length).toEqual(1);
  });

  it('should reset state on deleteStandardFailure', () => {
    const previousState: HvacStandardsState = <any>{
      termsOfService: null,
      standards: defaultStandards,
    };

    const action = hvacStandardsActions.deleteStandardFailure();
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    // the state order is not necessarily preserved, so finding them by index won't work
    const standard1 = result.standards.find((m) => m.standardId == 'standardId1');
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');
    expect(standard1.name).toEqual('Standard 1');
    expect(standard2.name).toEqual('Standard 2');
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

  it('should set selectedPressureClassId to null on setSelectedStandard', () => {
    const previousState: HvacStandardsState = <any>{
      selectedStandardId: null,
      selectedPressureClassId: 'pressureClassId1'
    };

    const selectedStandardId = 'selectedStandardId';

    const action = hvacStandardsActions.setSelectedStandard({ standardId: selectedStandardId });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.selectedPressureClassId).toEqual(null);
  });

  it('should set selectedPressureClassId on setSelectedPressureClass', () => {
    const previousState: HvacStandardsState = <any>{
      selectedPressureClassId: null,
    };

    const selectedPressureClassId = 'selectedPressureClassId';

    const action = hvacStandardsActions.setSelectedPressureClass({ pressureClassId: selectedPressureClassId });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.selectedPressureClassId).toEqual(selectedPressureClassId);
  });

  it('should add pressureClass on createPressureClassSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      standards: defaultStandards,
    };

    const pressureClass: PressureClass = { name: 'pressureClass 3', pressureClassId: 'pressureClassId3', standardId: 'standardId1' };

    const action = hvacStandardsActions.createPressureClassSuccess({ payload: pressureClass });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    const standard1 = result.standards.find((m) => m.standardId == 'standardId1');
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');

    expect(standard1.pressureClasses.length).toEqual(2);
    expect(standard2.pressureClasses.length).toEqual(1);
    expect(standard1.pressureClasses[0]).toEqual({ name: 'pressureClass 1', pressureClassId: 'pressureClassId1' });
    expect(standard1.pressureClasses[1]).toEqual({ name: 'pressureClass 3', pressureClassId: 'pressureClassId3' });
    expect(standard2.pressureClasses[0]).toEqual({ name: 'pressureClass 2', pressureClassId: 'pressureClassId2' });
  });

  it('should delete pressureClass on deletePressureClassSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      standards: defaultStandards,
    };

    const pressureClassId = 'pressureClassId1';

    const action = hvacStandardsActions.deletePressureClassSuccess({ pressureClassId });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    const standard1 = result.standards.find((m) => m.standardId == 'standardId1');
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');

    expect(standard1.pressureClasses.length).toEqual(0);
    expect(standard2.pressureClasses.length).toEqual(1);
    expect(standard2.pressureClasses[0]).toEqual({ name: 'pressureClass 2', pressureClassId: 'pressureClassId2' });
  });

  it('should edit pressureClass on editPressureClassSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      standards: defaultStandards,
    };

    const pressureClass: PressureClass = { name: 'pressureClass 1 edited', pressureClassId: 'pressureClassId1', standardId: 'standardId1' };

    const action = hvacStandardsActions.editPressureClassSuccess({ payload: pressureClass });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    const standard1 = result.standards.find((m) => m.standardId == 'standardId1');
    const standard2 = result.standards.find((m) => m.standardId == 'standardId2');

    expect(standard1.pressureClasses.length).toEqual(1);
    expect(standard2.pressureClasses.length).toEqual(1);

    expect(standard1.pressureClasses[0]).toEqual({ name: 'pressureClass 1 edited', pressureClassId: 'pressureClassId1' });
    expect(standard2.pressureClasses[0]).toEqual({ name: 'pressureClass 2', pressureClassId: 'pressureClassId2' });
  });

  it('should delete dimension on deleteDimensionSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      dimensions: defaultDimensions,
    };

    const dimensionId = 'dimensionId1';

    const action = hvacStandardsActions.deleteDimensionSuccess({ dimensionId });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.dimensions.find((m) => m.dimensionId == dimensionId)).toBeUndefined();
    expect(result.dimensions.find((m) => m.dimensionId == 'dimensionId2').dimension).toEqual(12);
    expect(result.dimensions.length).toEqual(1);
  });

  it('should add dimension on createDimensionSuccess', () => {
    const previousState: HvacStandardsState = <any>{
      dimensions: defaultDimensions,
    };

    const dimension: Dimension = {
      dimension: 14,
      dimensionId: 'dimensionId3',
      pressureClassId: 'pressureClassId1',
      gauge: 1,
      shape: 'Rectangular'
    };

    const action = hvacStandardsActions.createDimensionSuccess({ payload: dimension });
    const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

    expect(result.dimensions.find((m) => m.dimensionId == 'dimensionId3')).toEqual(dimension);
    expect(result.dimensions.find((m) => m.dimensionId == 'dimensionId2').dimension).toEqual(12);
    expect(result.dimensions.length).toEqual(3);
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
