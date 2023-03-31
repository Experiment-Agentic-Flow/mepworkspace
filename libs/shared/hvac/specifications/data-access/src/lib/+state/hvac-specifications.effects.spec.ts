import { TestBed, inject } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of } from 'rxjs';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import * as hvacSpecificationsActions from './hvac-specifications.actions';
import { cold, hot } from 'jasmine-marbles';
import { HvacSpecificationsEffects } from './hvac-specifications.effects';
import { Gauge, Metal, Shop } from '@hcworkspace/shared/hvac/specifications/model';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { HvacSpecificationsConfig } from '../config/hvac-specifications.config';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Component } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@Component({ template: '' })
class FakeComponent { }

describe('HvacSpecificationsEffects', () => {
  let actions$;

  beforeEach(() => {
    const hvacShopDataService: HvacShopDataService = <any>{
      getShops() { },
      createShop() { },
      getAllMetals() { },
      editMetal() { },
      getGauges() { },
    };
    const routes: Routes = [{ path: 'apiError', component: FakeComponent }];
    const toastService: ToastService = <any>{
      error() { },
    };

    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
      ],
      providers: [
        HvacSpecificationsEffects,
        { provide: HvacSpecificationsConfig, useValue: {} },
        { provide: HvacShopDataService, useFactory: () => hvacShopDataService },
        { provide: ToastService, useFactory: () => toastService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject(
    [HvacSpecificationsEffects],
    (hvacSpecificationsEffects: HvacSpecificationsEffects) => {
      expect(hvacSpecificationsEffects).toBeTruthy();
    }
  ));

  describe('editMetal$ effect', () => {
    const metalId = 'metalId';
    const request = { name: 'Metal Name 1'};
    const metal = { metalId: metalId, name: 'New Name' };
    it('should return editMetalSuccess with the edited metal on success', () => {
      actions$ = hot('a', { a: hvacSpecificationsActions.editMetal({ payload: { metalId, request } }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'editMetal').and.returnValue(of(metal));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.editMetal$).toBeObservable(
        hot('a', {
          a: hvacSpecificationsActions.editMetalSuccess({ payload: metal }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should return editMetalFailure with the error message on failure', () => {
      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      actions$ = hot('a', { a: hvacSpecificationsActions.editMetal({ payload: { metalId, request } }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'editMetal').and.returnValue(cold('#', {}, 'error!'));

      const expectedError = { message: 'en.en.hvacSpecifications.materials.editMetalError', error: 'error!' };

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);
      expect(hvacSpecificationsEffects.editMetal$).toBeObservable(
        hot('(a)', {
          a: hvacSpecificationsActions.editMetalFailure({ payload: expectedError }),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
      expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
    });
  });

  describe('initializeShop$', () => {
    it('should call shopSelectedSuccess action when getShops returns a shop that matches the company name', () => {
      const shops: Shop[] = [
        { shopId: 'shop1Id', name: 'Shop 1' },
        { shopId: 'shop2Id', name: 'Shop 2' },
      ];
      actions$ = hot('a', { a: hvacSpecificationsActions.initializeShop({ shopName: 'Shop 1' }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getShops').and.returnValue(of(shops));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.initializeShop$).toBeObservable(
        hot('a', {
          a: hvacSpecificationsActions.shopSelectedSuccess({ selectedShopId: 'shop1Id' }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call createShop action when getShops does not return a  shop that matches the company name', () => {
      const shops: Shop[] = [
        { shopId: 'shop1Id', name: 'Shop 1' },
        { shopId: 'shop2Id', name: 'Shop 2' },
      ];
      actions$ = hot('a', { a: hvacSpecificationsActions.initializeShop({ shopName: 'MissingShop' }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getShops').and.returnValue(of(shops));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.initializeShop$).toBeObservable(
        hot('a', {
          a: hvacSpecificationsActions.createShop({ shopName: 'MissingShop' }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should redirect to /apiError when an error occurs on getShops', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      actions$ = hot('a', { a: hvacSpecificationsActions.initializeShop({ shopName: 'DummyShopName' }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getShops').and.returnValue(cold('#', {}, 'error!'));

      const expectedError = { message: 'en.en.hvacSpecifications.shops.getShopsError', error: 'error!' };

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);
      expect(hvacSpecificationsEffects.initializeShop$).toBeObservable(
        hot('(a)', {
          a: hvacSpecificationsActions.shopSelectedFailure(expectedError),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
    });
  });

  describe('createShop$', () => {
    it('should call shopSelectedSuccess action when createShop is successful and returns a shop id', () => {
      actions$ = hot('a', { a: hvacSpecificationsActions.createShop({ shopName: 'DummyShopName' }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'createShop').and.returnValue(of('dummyShopId'));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.createShop$).toBeObservable(
        hot('a', {
          a: hvacSpecificationsActions.shopSelectedSuccess({ selectedShopId: 'dummyShopId' }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should redirect to /apiError when an error occurs on createShop', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      actions$ = hot('a', { a: hvacSpecificationsActions.createShop({ shopName: 'DummyShopName' }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'createShop').and.returnValue(cold('#', {}, 'error!'));

      const expectedError = { message: 'en.en.hvacSpecifications.shops.createShopError', error: 'error!' };

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);
      expect(hvacSpecificationsEffects.createShop$).toBeObservable(
        hot('(a)', {
          a: hvacSpecificationsActions.shopSelectedFailure(expectedError),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
    });
  });

  describe('loadMetals$', () => {
    it('should return loadMetalsSuccess action when it is called', () => {
      const shopId = 'shopId';
      const metals: Metal[] = [
        { metalId: 'metalId1', name: 'Metal 1' },
        { metalId: 'metalId2', name: 'Metal 2' },
      ];
      actions$ = hot('a', { a: hvacSpecificationsActions.loadMetals({ shopId }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getAllMetals').and.returnValue(of(metals));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.loadMetals$).toBeObservable(hot('a', { a: hvacSpecificationsActions.loadMetalsSuccess({ metals }) }));
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should redirect to /apiError when an error occurs on getAllMetals', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      actions$ = hot('a', { a: hvacSpecificationsActions.loadMetals({ shopId: 'shopId' }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getAllMetals').and.returnValue(cold('#', {}, 'error!'));

      const expectedError = { message: 'en.en.hvacSpecifications.materials.loadMetalsError', error: 'error!' };

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);
      expect(hvacSpecificationsEffects.loadMetals$).toBeObservable(
        hot('(a)', {
          a: hvacSpecificationsActions.loadMetalsFailure(),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
    });
  });

  describe('setSelectedMaterial$ effect', () => {
    const metalId = 'metalId';
    const gauges : Gauge[] = [
      { 'gaugeId': 'gauge1Id', 'metalId': metalId, 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
      { 'gaugeId': 'gauge2Id', 'metalId': metalId, 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
    ];
    it('should return loadGaugesSuccess when a material is selected', () => {
      actions$ = hot('a', { a: hvacSpecificationsActions.setSelectedMaterial({ materialId: metalId }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getGauges').and.returnValue(of(gauges));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.setSelectedMaterial$).toBeObservable(
        hot('a', {
          a: hvacSpecificationsActions.loadGaugesSuccess({ gauges }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
    
    it('should do nothing when an undefined material is set', () => {
      actions$ = hot('a', { a: hvacSpecificationsActions.setSelectedMaterial({ materialId: undefined }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getGauges').and.returnValue(of(gauges));

      expect(serviceSpy).not.toHaveBeenCalled();
    });

    it('should return loadGaugesFailure with the error message on failure', () => {
      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      actions$ = hot('a', { a: hvacSpecificationsActions.setSelectedMaterial({ materialId: metalId }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getGauges').and.returnValue(cold('#', {}, 'error!'));

      const expectedError = { message: 'en.en.hvacSpecifications.materials.loadGaugesError', error: 'error!' };

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);
      expect(hvacSpecificationsEffects.setSelectedMaterial$).toBeObservable(
        hot('(a)', {
          a: hvacSpecificationsActions.loadGaugesFailure(),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
      expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
    });
  });
});
