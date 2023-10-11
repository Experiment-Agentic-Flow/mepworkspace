import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { HvacStandardsFacade } from '../..';
import * as hvacStandardsActions from './hvac-standards.actions';
import { hvacStandardsQuery } from './hvac-standards.selectors';
import { of, EMPTY } from 'rxjs';
import {
  CreateDimensionRequest, CreateShopRequest, CreateStandardRequest,
  Dimension, Gauge, Material, Shape, UiStandard, UpdateDimensionRequest,
  ReplacePressureClassRequest, UpdateStandard, UpdateGaugeRequest
}
  from '@hcworkspace/shared/hvac/standards/model';

describe('HvacStandardsFacade', () => {
  const gauges: Gauge[] = [
    { 'id': 'gauge1Id', 'label': 16, 'cost': 1.00, 'weight': 1.00, },
    { 'id': 'gauge2Id', 'label': 18, 'cost': 2.00, 'weight': 2.00, },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HvacStandardsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(HvacStandardsFacade);
    expect(subject).toBeTruthy();
  });

  it('should dispatch an action to initialize the shops', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const shopRequest: CreateShopRequest = { name: 'DummyShopName', currency: "USD" }
    subject.initializeShop(shopRequest);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.initializeShop({ shopRequest }));
  });

  it('should return the selected shop id', () => {
    const mockStore = TestBed.inject(Store);
    const selectedShopId = 'DummyShopId';
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacStandardsQuery.getSelectedShopId) {
        return of(selectedShopId);
      }
      return EMPTY;
    });

    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);

    const emits = [];
    subject.selectedShopId$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(selectedShopId);
  });

  it('should return the selected material id', () => {
    const mockStore = TestBed.inject(Store);
    const selectedMaterialId = 'materialId';
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacStandardsQuery.getSelectedMaterialId) {
        return of(selectedMaterialId);
      }
      return EMPTY;
    });

    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);

    const emits = [];
    subject.selectedMaterialId$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(selectedMaterialId);
  });

  it('should return the selected standard id', () => {
    const mockStore = TestBed.inject(Store);
    const selectedStandardId = 'standardId';
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacStandardsQuery.getSelectedStandardId) {
        return of(selectedStandardId);
      }
      return EMPTY;
    });

    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);

    const emits = [];
    subject.selectedStandardId$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(selectedStandardId);
  });

  it('should dispatch an action to set the gauges', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);

    subject.setGauges(gauges);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.setGauges({ gauges }));
  });

  it('should dispatch an action to set the selected material', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const materialId = 'materialId';

    subject.setSelectedMaterial(materialId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.setSelectedMaterial({ materialId }));
  });

  it('should dispatch an action to set the selected pressureClass', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const pressureClassId = 'pressureClassId';

    subject.setSelectedPressureClass(pressureClassId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.setSelectedPressureClass({ pressureClassId }));
  });

  it('should dispatch an action to set the selected standard', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const standardId = 'standardId';

    subject.setSelectedStandard(standardId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.setSelectedStandard({ standardId }));
  });

  it('should dispatch an action to load the materials', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const shopId = 'shopId';

    subject.loadMaterials(shopId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.loadMaterials({ shopId }));
  });

  it('should dispatch an action to load the dimensions', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const pressureClassId = 'pressureClassId';

    subject.loadDimensions(pressureClassId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.loadDimensions({ pressureClassId }));
  });

  it('should dispatch an action to load the standards with a projectId', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const shopId = 'shopId';
    const projectId = 'projectId';

    subject.loadStandards(shopId, projectId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.loadStandards({ payload: { shopId, projectId } }));
  });

  it('should dispatch an action to load the standards without a projectId', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const shopId = 'shopId';

    subject.loadStandards(shopId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.loadStandards({ payload: { shopId, projectId: null } }));
  });

  it('should dispatch an action to import the standards ', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const shopId = 'shopId';
    const projectId = 'projectId';
    const shopStandards = [];
    subject.importShopStandards(shopId, projectId, shopStandards);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.importShopStandards({ shopId, projectId, shopStandardsToImport: shopStandards }));
  });

  it('should dispatch an action to load the standard', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const standardId = 'standardId';

    subject.loadPressureClasses(standardId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.loadPressureClasses({ standardId }));
  });

  [
    {
      request: { name: 'New dummy standard', shopId: "Dummy shop id", projectId: "Dummy project id" }
    },
    {
      request: { name: 'New dummy standard', shopId: "Dummy shop id" }
    }

  ].forEach((testCase) =>
    it('should dispatch an action to create the standard', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);

      subject.createStandard(testCase.request);

      expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.createStandard({ createStandardRequest: testCase.request }));
    }));

  it('should dispatch an action to delete the standard', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const standardId = 'standardId';
    const standard = { id: standardId } as UiStandard

    subject.deleteStandard(standard);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.deleteStandard({ standard }));
  });

  it('should dispatch an action to edit the materials', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const materialId = 'materialId';
    const request = { name: 'Material name' };

    subject.editMaterial(materialId, request);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.editMaterial({ payload: { materialId, request } }));
  });

  it('should dispatch an action to edit the dimension', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const dimensionId = 'dimensionId';
    const request: UpdateDimensionRequest = { longSideDimension: 2, gaugeLabel: 18, shape: Shape.Rectangular };

    subject.editDimension(dimensionId, request);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.editDimension({ payload: { dimensionId, request } }));
  });

  it('should dispatch an action to edit the standards', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const standardId = 'standardId';
    const updateStandardModel: UpdateStandard = {
      name: 'Standard name',
      projectId: 'Dummy project id',
      pressureClasses: [{ name: 'pressureClass1', id: 'pressureClassId' }]
    };

    subject.editStandard(standardId, updateStandardModel);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.editStandard({ payload: { standardId, updateStandardModel } }));
  });

  it('should return the materials', () => {
    const mockStore = TestBed.inject(Store);
    const materials: Material[] = [
      { id: 'materialId1', name: 'Material 1' },
      { id: 'materialId2', name: 'Material 2' },
    ];

    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacStandardsQuery.getMaterials) {
        return of(materials);
      }
      return EMPTY;
    });

    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);

    const emits = [];
    subject.materials$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(materials);
  });

  it('should return the dimensions', () => {
    const mockStore = TestBed.inject(Store);
    const dimensions: Dimension[] = [
      { id: 'dimensionId1', longSideDimension: 1, gaugeLabel: 16, shape: Shape.Rectangular },
      { id: 'dimensionId2', longSideDimension: 2, gaugeLabel: 16, shape: Shape.Rectangular },
    ];

    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacStandardsQuery.getDimensions) {
        return of(dimensions);
      }
      return EMPTY;
    });

    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);

    const emits = [];
    subject.dimensions$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(dimensions);
  });

  it('should return the gauges', () => {
    const mockStore = TestBed.inject(Store);

    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacStandardsQuery.getGauges) {
        return of(gauges);
      }
      return EMPTY;
    });

    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);

    const emits = [];
    subject.gauges$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(gauges);
  });

  it('should return the standards', () => {
    const mockStore = TestBed.inject(Store);
    const standards: UiStandard[] = [
      { id: 'standardId1', name: 'Standard 1', pressureClasses: [{ name: 'pressureClass 1', id: 'pressureClassId1' }] },
      { id: 'standardId2', name: 'Standard 2', pressureClasses: [{ name: 'pressureClass 2', id: 'pressureClassId2' }] },
    ];

    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacStandardsQuery.getStandards) {
        return of(standards);
      }
      return EMPTY;
    });

    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);

    const emits = [];
    subject.standards$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(standards);
  });

  it('should return the selected project id', () => {
    const mockStore = TestBed.inject(Store);
    const projectId = 'projectId';

    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacStandardsQuery.getSelectedProjectId) {
        return of(projectId);
      }
      return EMPTY;
    });

    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);

    const emits = [];
    subject.selectedProjectId$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(projectId);
  });

  it('should dispatch an action to create the pressure class', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const standardId = 'standardId';
    const request = { standardId, name: 'pressureClass' };

    subject.createPressureClass(request);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.createPressureClass({ request }));
  });

  it('should dispatch an action to delete the pressure class', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const pressureClassId = 'pressureClassId';

    subject.deletePressureClass(pressureClassId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.deletePressureClass({ pressureClassId }));
  });

  it('should dispatch an action to edit the pressure class', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const pressureClassId = 'pressureClassId';
    const request: ReplacePressureClassRequest = { name: 'pressureClass' };

    subject.editPressureClass(pressureClassId, request);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.editPressureClass({ payload: { pressureClassId, request } }));
  });

  it('should dispatch an action to delete the dimension', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const dimensionId = 'dimensionId';

    subject.deleteDimension(dimensionId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.deleteDimension({ dimensionId }));
  });

  it('should dispatch an action to create the dimension', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const request: CreateDimensionRequest = { longSideDimension: 2, gaugeLabel: 18, shape: Shape.Rectangular, pressureClassId: 'pressureClassId' };

    subject.createDimension(request);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.createDimension({ request }));
  });

  it('should dispatch an action to set the selected project', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const projectId = 'projectId';

    subject.setSelectedProject(projectId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.setSelectedProject({ projectId }));
  });

  it('should dispatch an action to edit the gauge', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacStandardsFacade = TestBed.inject(HvacStandardsFacade);
    const gaugeId = 'gaugeId';
    const request: UpdateGaugeRequest = { cost: 2, label: 1, weight: 1.0001 };

    subject.editGauge(gaugeId, request);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacStandardsActions.editGauge({ payload: { gaugeId, request } }));
  });
});
