import { HvacStandardsState, hvacStandardsReducer, reducer, initialState } from './hvac-standards.reducer';
import * as hvacStandardsActions from './hvac-standards.actions';
import { Dimension, Gauge, Material, PressureClass, Shape, UiStandard } from '@hcworkspace/shared/hvac/standards/model';

describe('HvacStandards Reducer', () => {
  const defaultGauges: Gauge[] = [
    { id: 'gauge1Id', label: 16, cost: 1.0, weight: 1.0 },
    { id: 'gauge2Id', label: 18, cost: 2.0, weight: 2.0 },
  ];

  const defaultStandards: UiStandard[] = [
    { id: 'standardId1', name: 'Standard 1', pressureClasses: [{ name: 'pressureClass 1', id: 'pressureClassId1' }] },
    { id: 'standardId2', name: 'Standard 2', pressureClasses: [{ name: 'pressureClass 2', id: 'pressureClassId2' }] },
  ];

  const defaultMaterials: Material[] = [
    { id: 'materialId1', name: 'Material 1' },
    { id: 'materialId2', name: 'Material 2' },
  ];

  const defaultDimensions: Dimension[] = [
    { id: 'dimensionId1', longSideDimension: 10, gaugeLabel: 16, shape: Shape.Rectangular },
    { id: 'dimensionId2', longSideDimension: 12, gaugeLabel: 16, shape: Shape.Rectangular },
  ];

  describe('createStandard', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.createStandard({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('createStandardSuccess', () => {
    it('should add standard and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        standards: defaultStandards,
        isSpinnerVisible: true,
      };

      const standard: UiStandard = {
        id: 'standardId3',
        name: 'Standard 3',
        pressureClasses: [{ name: 'pressureClass 3', id: 'pressureClassId3' }],
      };

      const action = hvacStandardsActions.createStandardSuccess({ standard: standard });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      // the state order is not necessarily preserved, so finding them by index won't work
      expect(result.standards.length).toEqual(3);
      const newStandard = result.standards.find((m) => m.id == 'standardId3');
      expect(newStandard.name).toEqual('Standard 3');
      expect(newStandard.pressureClasses[0]).toEqual({ name: 'pressureClass 3', id: 'pressureClassId3' });

      // The new standard should be selected as well
      expect(result.selectedStandardId).toEqual(standard.id);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('createStandardFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.createStandardFailure({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('editMaterial', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.editMaterial({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('editMaterialSuccess', () => {
    it('should edit material and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        materials: defaultMaterials,
        isSpinnerVisible: true,
      };

      const material = { id: 'materialId1', name: 'Material 1 Edited' };

      const action = hvacStandardsActions.editMaterialSuccess({ payload: material });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      // the state order is not necessarily preserved, so finding them by index won't work
      expect(result.materials.find((m) => m.id == 'materialId1').name).toEqual('Material 1 Edited');
      expect(result.materials.find((m) => m.id == 'materialId2').name).toEqual('Material 2');
      expect(result.materials.length).toEqual(2);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('editMaterialFailure', () => {
    it('should set isSpinnerVisible to false and reset materials state', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        materials: defaultMaterials,
        isSpinnerVisible: true,
      };

      const action = hvacStandardsActions.editMaterialFailure({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.materials).toEqual(defaultMaterials);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('editStandard', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.editStandard({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('editStandardSuccess', () => {
    it('should edit standard and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        standards: defaultStandards,
        isSpinnerVisible: true,
      };

      const standard: UiStandard = {
        id: 'standardId1',
        name: 'Standard 1 Edited',
        pressureClasses: [{ name: 'pressureClass 1 Edited', id: 'pressureClassId' }],
      };

      const action = hvacStandardsActions.editStandardSuccess({ payload: standard });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      // the state order is not necessarily preserved, so finding them by index won't work
      const standard1 = result.standards.find((m) => m.id == 'standardId1');
      const standard2 = result.standards.find((m) => m.id == 'standardId2');
      expect(standard1.name).toEqual('Standard 1 Edited');
      expect(standard1.pressureClasses[0]).toEqual({ name: 'pressureClass 1 Edited', id: 'pressureClassId' });
      expect(standard2.name).toEqual('Standard 2');
      expect(standard2.pressureClasses[0]).toEqual({ name: 'pressureClass 2', id: 'pressureClassId2' });
      expect(result.standards.length).toEqual(2);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('editStandardFailure', () => {
    it('should set isSpinnerVisible to false and reset standard state', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        standards: defaultStandards,
        isSpinnerVisible: true,
      };

      const action = hvacStandardsActions.editStandardFailure({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.standards).toEqual(defaultStandards);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('loadGaugesSuccess', () => {
    it('should set gauges and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.loadGaugesSuccess({ gauges: defaultGauges });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.gauges[0].label).toEqual(16);
      expect(result.gauges).toEqual(defaultGauges);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('loadGaugesFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.loadGaugesFailure();
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('loadMaterials', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.loadMaterials({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('loadMaterialsSuccess', () => {
    it('should set materials and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.loadMaterialsSuccess({ materials: defaultMaterials });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.materials[0].name).toEqual('Material 1');
      expect(result.materials).toEqual(defaultMaterials);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('loadMaterialsFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.loadMaterialsFailure();
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('loadStandards', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.loadStandards({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('loadStandardsSuccess', () => {
    it('should set standards and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.loadStandardsSuccess({ standards: defaultStandards });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.standards[0].name).toEqual('Standard 1');
      expect(result.standards).toEqual(defaultStandards);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('loadStandardsFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.loadStandardsFailure();
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('importShopStandards', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.importShopStandards({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
      expect(result.selectedStandardId).toEqual(null);
    });
  });

  describe('importShopStandardsFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.importShopStandardsFailure();
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('importShopStandardsSuccess', () => {
    it('should set standards and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true, standards: defaultStandards };

      const newStandards: UiStandard[] = [
        {
          id: 'standardId3',
          name: 'Standard 3',
          pressureClasses: [{ name: 'pressureClass 3', id: 'pressureClassId3' }],
        },
        {
          id: 'standardId4',
          name: 'Standard 4',
          pressureClasses: [{ name: 'pressureClass 4', id: 'pressureClassId4' }],
        },
      ];
      const action = hvacStandardsActions.importShopStandardsSuccess({ standards: newStandards });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.standards[0].name).toEqual('Standard 1');
      expect(result.standards).toEqual([...defaultStandards, ...newStandards]);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('loadStandard', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.loadPressureClasses({ standardId: 'standardId' });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('loadPressureClassesSuccess', () => {
    it('should set replace the pressure classes for the standard and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        standards: defaultStandards,
        isSpinnerVisible: true,
      };

      const standard: UiStandard = {
        id: 'standardId1',
        name: 'Standard 1 Loaded',
        pressureClasses: [{ name: 'pressureClass 1 Loaded', id: 'pressureClassId1' }],
      };

      const action = hvacStandardsActions.loadPressureClassesSuccess({
        standardId: standard.id,
        pressureClasses: standard.pressureClasses,
      });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      // the state order is not necessarily preserved, so finding them by index won't work
      const standard1 = result.standards.find((m) => m.id == 'standardId1');
      const standard2 = result.standards.find((m) => m.id == 'standardId2');

      expect(standard1.name).toEqual('Standard 1');
      expect(standard1.pressureClasses[0]).toEqual({ name: 'pressureClass 1 Loaded', id: 'pressureClassId1' });
      expect(standard2.name).toEqual('Standard 2');
      expect(standard2.pressureClasses[0]).toEqual({ name: 'pressureClass 2', id: 'pressureClassId2' });
      expect(result.standards.length).toEqual(2);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('loadStandardFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.loadPressureClassesFailure();
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('loadDimensions', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.loadDimensions({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('loadDimensionsSuccess', () => {
    it('should set dimensions and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.loadDimensionsSuccess({ dimensions: defaultDimensions });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.dimensions[0].id).toEqual('dimensionId1');
      expect(result.dimensions).toEqual(defaultDimensions);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('loadDimensionsFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.loadDimensionsFailure();
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('editDimensionSuccess', () => {
    it('should edit dimension', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        dimensions: defaultDimensions,
      };

      const dimension = { ...defaultDimensions[0], longSideDimension: 1 };

      const action = hvacStandardsActions.editDimensionSuccess({ payload: dimension });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      // the state order is not necessarily preserved, so finding them by index won't work
      expect(result.dimensions.find((m) => m.id == 'dimensionId1').longSideDimension).toEqual(1);
      expect(result.dimensions.find((m) => m.id == 'dimensionId2').longSideDimension).toEqual(12);
      expect(result.dimensions.length).toEqual(2);
    });
  });

  describe('editDimensionFailure', () => {
    it('should set isSpinnerVisible to false and reset the dimensions state', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        dimensions: defaultDimensions,
        isSpinnerVisible: true,
      };

      const action = hvacStandardsActions.editDimensionFailure({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.dimensions).toEqual(defaultDimensions);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('editGaugeSuccess', () => {
    it('should edit gauge', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        gauges: defaultGauges,
      };

      const gauge = { ...defaultGauges[0], weight: 9.0001 };

      const action = hvacStandardsActions.editGaugeSuccess({ payload: gauge });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      // the state order is not necessarily preserved, so finding them by index won't work
      expect(result.gauges.find((m) => m.id == 'gauge1Id').weight).toEqual(9.0001);
      expect(result.gauges.find((m) => m.id == 'gauge2Id').weight).toEqual(2);
      expect(result.gauges.length).toEqual(2);
    });
  });

  describe('editGaugeFailure', () => {
    it('should set isSpinnerVisible to false and reset the gauges state', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        gauges: defaultGauges,
        isSpinnerVisible: true,
      };

      const action = hvacStandardsActions.editGaugeFailure({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.gauges).toEqual(defaultGauges);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('setGauges', () => {
    it('should set gauges and set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.setGauges({ gauges: defaultGauges });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.gauges).toEqual(defaultGauges);
      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('setSelectedMaterial', () => {
    it('should set selectedMaterial and set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.setSelectedMaterial({ materialId: defaultMaterials[0].id });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.selectedMaterialId).toEqual(defaultMaterials[0].id);
      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('setSelectedStandard', () => {
    it('should set selectedStandard', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.setSelectedStandard({ standardId: defaultStandards[0].id });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.selectedStandardId).toEqual(defaultStandards[0].id);
    });

    it('should set selectedStandard and set isSpinnerVisible to false if the action does not have a standardId', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.setSelectedStandard({ standardId: null });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.selectedStandardId).toEqual(null);
      expect(result.isSpinnerVisible).toEqual(false);
    });

    it('should set the selectedPressureClassId to null', () => {
      const previousState: HvacStandardsState = <any>{
        isSpinnerVisible: false,
        selectedPressureClassId: 'selectedPressureClassId',
      };

      const action = hvacStandardsActions.setSelectedStandard({ standardId: defaultStandards[0].id });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.selectedPressureClassId).toEqual(null);
    });
  });

  describe('setSelectedPressureClass', () => {
    it('should set selectedPressureClass and set selectedStandardId to null', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const selectedPressureClassId = 'selectedPressureClassId';

      const action = hvacStandardsActions.setSelectedPressureClass({ pressureClassId: selectedPressureClassId });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.selectedPressureClassId).toEqual(selectedPressureClassId);
      expect(result.selectedStandardId).toEqual(null);
    });
  });

  describe('deleteStandardSuccess', () => {
    it('should delete standard', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        standards: defaultStandards,
      };

      const standardId = 'standardId1';

      const action = hvacStandardsActions.deleteStandardSuccess({ standardId });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      // the state order is not necessarily preserved, so finding them by index won't work
      const standard2 = result.standards.find((m) => m.id == 'standardId2');
      expect(standard2.name).toEqual('Standard 2');
      expect(result.standards.length).toEqual(1);
    });
  });

  describe('deleteStandardFailure', () => {
    it('should reset the standards state', () => {
      const previousState: HvacStandardsState = <any>{
        termsOfService: null,
        standards: defaultStandards,
      };

      const action = hvacStandardsActions.deleteStandardFailure();
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      // the state order is not necessarily preserved, so finding them by index won't work
      const standard1 = result.standards.find((m) => m.id == 'standardId1');
      const standard2 = result.standards.find((m) => m.id == 'standardId2');
      expect(standard1.name).toEqual('Standard 1');
      expect(standard2.name).toEqual('Standard 2');
      expect(result.standards.length).toEqual(2);
    });
  });

  describe('createShop', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.createShop({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('initializeShop', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.initializeShop({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('shopSelectedSuccess', () => {
    it('should set selectedShopId and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.shopSelectedSuccess({ selectedShopId: 'Shop 1', currency: 'DummyCurrency' });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.selectedShopId).toEqual('Shop 1');
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('shopSelectedFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.shopSelectedFailure({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('createPressureClass', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.createPressureClass({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('createPressureClassSuccess', () => {
    it('should add pressureClass to the correct standard and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{
        standards: defaultStandards,
        isSpinnerVisible: true,
      };

      const pressureClass: PressureClass = { name: 'pressureClass 3', id: 'pressureClassId3' };

      const action = hvacStandardsActions.createPressureClassSuccess({
        pressureClass: pressureClass,
        standardId: 'standardId1',
      });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      const standard1 = result.standards.find((m) => m.id == 'standardId1');
      const standard2 = result.standards.find((m) => m.id == 'standardId2');

      expect(standard1.pressureClasses.length).toEqual(2);
      expect(standard2.pressureClasses.length).toEqual(1);
      expect(standard1.pressureClasses[0]).toEqual({ name: 'pressureClass 1', id: 'pressureClassId1' });
      expect(standard1.pressureClasses[1]).toEqual({ name: 'pressureClass 3', id: 'pressureClassId3' });
      expect(standard2.pressureClasses[0]).toEqual({ name: 'pressureClass 2', id: 'pressureClassId2' });

      expect(result.isSpinnerVisible).toEqual(false);
    });

    it('should set selectedPressureClassId', () => {
      const previousState: HvacStandardsState = <any>{
        standards: defaultStandards,
      };

      const pressureClass: PressureClass = { name: 'pressureClass 3', id: 'pressureClassId3' };

      const action = hvacStandardsActions.createPressureClassSuccess({
        pressureClass: pressureClass,
        standardId: 'standardId1',
      });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.selectedPressureClassId).toEqual('pressureClassId3');
    });

    it('should set selectedStandardId to null', () => {
      const previousState: HvacStandardsState = <any>{
        standards: defaultStandards,
        selectedStandardId: 'standardId1',
      };

      const pressureClass: PressureClass = { name: 'pressureClass 3', id: 'pressureClassId3' };

      const action = hvacStandardsActions.createPressureClassSuccess({
        pressureClass: pressureClass,
        standardId: 'standardId1',
      });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.selectedStandardId).toEqual(null);
    });
  });

  describe('createPressureClassFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: true };

      const action = hvacStandardsActions.createPressureClassFailure({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('deletePressureClassSuccess', () => {
    it('should delete pressureClass', () => {
      const previousState: HvacStandardsState = <any>{
        standards: defaultStandards,
      };

      const pressureClassId = 'pressureClassId1';

      const action = hvacStandardsActions.deletePressureClassSuccess({ pressureClassId });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      const standard1 = result.standards.find((m) => m.id == 'standardId1');
      const standard2 = result.standards.find((m) => m.id == 'standardId2');

      expect(standard1.pressureClasses.length).toEqual(0);
      expect(standard2.pressureClasses.length).toEqual(1);
      expect(standard2.pressureClasses[0]).toEqual({ name: 'pressureClass 2', id: 'pressureClassId2' });
    });
  });

  describe('deletePressureClassFailure', () => {
    it('should reset the standards state', () => {
      const previousState: HvacStandardsState = <any>{
        standards: defaultStandards,
      };

      const action = hvacStandardsActions.deletePressureClassFailure();
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.standards).toEqual(defaultStandards);
    });
  });

  describe('editPressureClass', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.editPressureClass({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('editPressureClassSuccess', () => {
    it('should edit pressureClass and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{
        standards: defaultStandards,
        isSpinnerVisible: true,
      };

      const pressureClass: PressureClass = { name: 'pressureClass 1 edited', id: 'pressureClassId1' };

      const action = hvacStandardsActions.editPressureClassSuccess({ payload: pressureClass });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      const standard1 = result.standards.find((m) => m.id == 'standardId1');
      const standard2 = result.standards.find((m) => m.id == 'standardId2');

      expect(standard1.pressureClasses.length).toEqual(1);
      expect(standard2.pressureClasses.length).toEqual(1);

      expect(standard1.pressureClasses[0]).toEqual({ name: 'pressureClass 1 edited', id: 'pressureClassId1' });
      expect(standard2.pressureClasses[0]).toEqual({ name: 'pressureClass 2', id: 'pressureClassId2' });

      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('editPressureClassFailure', () => {
    it('should reset standards state and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{
        standards: defaultStandards,
        isSpinnerVisible: true,
      };

      const action = hvacStandardsActions.editPressureClassFailure({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.standards).toEqual(defaultStandards);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('deleteDimensionSuccess', () => {
    it('should delete dimension', () => {
      const previousState: HvacStandardsState = <any>{
        dimensions: defaultDimensions,
      };

      const dimensionId = 'dimensionId1';

      const action = hvacStandardsActions.deleteDimensionSuccess({ dimensionId });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.dimensions.find((m) => m.id == dimensionId)).toBeUndefined();
      expect(result.dimensions.find((m) => m.id == 'dimensionId2').longSideDimension).toEqual(12);
      expect(result.dimensions.length).toEqual(1);
    });
  });

  describe('deleteDimensionFailure', () => {
    it('should reset the dimensions state', () => {
      const previousState: HvacStandardsState = <any>{
        dimensions: defaultDimensions,
      };

      const action = hvacStandardsActions.deleteDimensionFailure();
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.dimensions).toEqual(defaultDimensions);
    });
  });

  describe('createDimension', () => {
    it('should set isSpinnerVisible to true', () => {
      const previousState: HvacStandardsState = <any>{ isSpinnerVisible: false };

      const action = hvacStandardsActions.createDimension({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  describe('createDimensionSuccess', () => {
    it('should add dimension and set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{
        dimensions: defaultDimensions,
        isSpinnerVisible: true,
      };

      const dimension: Dimension = {
        longSideDimension: 14,
        id: 'dimensionId3',
        gaugeLabel: 1,
        shape: Shape.Rectangular,
      };

      const action = hvacStandardsActions.createDimensionSuccess({ payload: dimension });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.dimensions.find((m) => m.id == 'dimensionId3')).toEqual(dimension);
      expect(result.dimensions.find((m) => m.id == 'dimensionId2').longSideDimension).toEqual(12);
      expect(result.dimensions.length).toEqual(3);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('createDimensionFailure', () => {
    it('should set isSpinnerVisible to false', () => {
      const previousState: HvacStandardsState = <any>{
        dimensions: defaultDimensions,
        isSpinnerVisible: true,
      };

      const action = hvacStandardsActions.createDimensionFailure({} as any);
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.dimensions).toEqual(defaultDimensions);
      expect(result.isSpinnerVisible).toEqual(false);
    });
  });

  describe('setSelectedProject', () => {
    it('should set selectedProject', () => {
      const previousState: HvacStandardsState = <any>{
        selectedProject: null,
        isSpinnerVisible: false,
      };

      const projectId = 'projectId';

      const action = hvacStandardsActions.setSelectedProject({ projectId });
      const result: HvacStandardsState = hvacStandardsReducer(previousState, action);

      expect(result.selectedProjectId).toEqual(projectId);
      expect(result.isSpinnerVisible).toEqual(true);
    });
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
