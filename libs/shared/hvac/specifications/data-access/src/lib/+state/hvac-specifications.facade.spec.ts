import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { HvacSpecificationsFacade } from '../..';
import * as hvacSpecificationsActions from './hvac-specifications.actions';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';
import { of, EMPTY } from 'rxjs';
import { Gauge, Metal } from '@hcworkspace/shared/hvac/specifications/model';

describe('HvacSpecificationsFacade', () => {
  const gauges : Gauge[] = [
    { 'gaugeId': 'gauge1Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
    { 'gaugeId': 'gauge2Id', 'metalId': 'metalId', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HvacSpecificationsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(HvacSpecificationsFacade);
    expect(subject).toBeTruthy();
  });

  it('should dispatch an action to initialize the shops', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);

    subject.initializeShop('DummyShopName');

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacSpecificationsActions.initializeShop({ shopName: 'DummyShopName' }));
  });

  it('should return the selected shop id', () => {
    const mockStore = TestBed.inject(Store);
    const selectedShopId = 'DummyShopId';
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacSpecificationsQuery.getSelectedShopId) {
        return of(selectedShopId);
      }
      return EMPTY;
    });

    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);

    const emits = [];
    subject.selectedShopId$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(selectedShopId);
  });

  it('should return the selected material id', () => {
    const mockStore = TestBed.inject(Store);
    const selectedMaterialId = 'materialId';
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacSpecificationsQuery.getSelectedMaterialId) {
        return of(selectedMaterialId);
      }
      return EMPTY;
    });

    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);

    const emits = [];
    subject.selectedMaterialId$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(selectedMaterialId);
  });

  it('should dispatch an action to set the gauges', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);

    subject.setGauges(gauges);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacSpecificationsActions.setGauges({ gauges }));
  });

  it('should dispatch an action to set the selected material', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);
    const materialId = 'materialId';

    subject.setSelectedMaterial(materialId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacSpecificationsActions.setSelectedMaterial({ materialId }));
  });

  it('should dispatch an action to load the metals', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);
    const shopId = 'shopId';

    subject.loadMetals(shopId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacSpecificationsActions.loadMetals({ shopId }));
  });

  it('should dispatch an action to edit the metals', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);
    const metalId = 'metalId';
    const request = { name: 'Metal name'};

    subject.editMetal(metalId, request);

    expect(mockStore.dispatch).toHaveBeenCalledWith(hvacSpecificationsActions.editMetal({ payload: { metalId, request } }));
  });

  it('should return the metals', () => {
    const mockStore = TestBed.inject(Store);
    const metals: Metal[] = [
      { metalId: 'metalId1', name: 'Metal 1' },
      { metalId: 'metalId2', name: 'Metal 2' },
    ];

    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacSpecificationsQuery.getMetals) {
        return of(metals);
      }
      return EMPTY;
    });

    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);

    const emits = [];
    subject.metals$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(metals);
  });

  it('should return the gauges', () => {
    const mockStore = TestBed.inject(Store);

    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === hvacSpecificationsQuery.getGauges) {
        return of(gauges);
      }
      return EMPTY;
    });

    const subject: HvacSpecificationsFacade = TestBed.inject(HvacSpecificationsFacade);

    const emits = [];
    subject.gauges$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(gauges);
  });
});
