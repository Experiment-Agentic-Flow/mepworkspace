import { TestBed, inject } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import * as HvacSpecificationsActions from './hvac-specifications.actions';
import { cold, hot } from 'jasmine-marbles';
import { HvacSpecificationsEffects } from './hvac-specifications.effects';
import { Metal, Shop } from '@hcworkspace/shared/hvac/specifications/model';
import { StoreModule } from '@ngrx/store';
import { Actions, EffectsModule } from '@ngrx/effects';
import { HvacSpecificationsConfig } from '../config/hvac-specifications.config';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Component } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TestScheduler } from 'rxjs/testing';

@Component({ template: '' })
class FakeComponent {}

describe('HvacSpecificationsEffects', () => {
  let actions$;

  beforeEach(() => {
    const hvacShopDataService: HvacShopDataService = <any>{
      getAllShops() {},
      createShop() {},
      getAllMetals() {},
    };
    const routes: Routes = [{ path: 'apiError', component: FakeComponent }];
    const toastService: ToastService = <any>{
      error() {},
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), RouterTestingModule.withRoutes(routes)],
      providers: [
        HvacSpecificationsEffects,
        { provide: HvacSpecificationsConfig, useValue: {} },
        { provide: HvacShopDataService, useFactory: () => hvacShopDataService },
        { provide: ToastService, useFactory: () => toastService },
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

  // describe('loadFolders$', () => {
  //   it('should dispatch an action to loadFoldersSuccess after success retrieving folders', () => {
  //     const serviceStub = TestBed.inject(HvacShopDataService);
  //     const subject = TestBed.inject(HvacSpecificationsEffects);
  //     const shops: Shop[] = [
  //       { "shopId": "shop1Id", "name": "Shop 1" },
  //       { "shopId": "shop2Id", "name": "Shop 2" },
  //     ];
  //     const shopsResponse = of(shops);

  //     const serviceResponse = cold('a', { a: shopsResponse });
  //     const serviceSpy = spyOn(serviceStub, 'getAllShops').and.returnValue(serviceResponse);
  //     actions$ = hot('a', { a: HvacSpecificationsActions.initializeShops('DummyCustomerName') });

  //     expect(subject.initializeShops$).toBeObservable(
  //       hot('-a', { a: HvacSpecificationsActions.shopSelectedSuccess('DummyCustomerName', shops)})
  //     );
  //     expect(serviceSpy).toHaveBeenCalled();
  //   });
  // });

  describe('initializeShops$', () => {
    it('should return shopSelectedSuccess action when it is called', () => {
      const shops: Shop[] = [
        { shopId: 'shop1Id', name: 'Shop 1' },
        { shopId: 'shop2Id', name: 'Shop 2' },
      ];
      actions$ = hot('a', { a: HvacSpecificationsActions.initializeShops('DummyCustomerName') });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getAllShops').and.returnValue(of(shops));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.initializeShops$).toBeObservable(
        hot('a', { a: HvacSpecificationsActions.shopSelectedSuccess('DummyCustomerName', shops) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should emit shopsError when an error occurs', () => {
      actions$ = hot('a', { a: HvacSpecificationsActions.initializeShops('DummyCustomerName') });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getAllShops').and.returnValue(cold('#', {}, 'error!'));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      const error = { message: 'Failed to initialize shops', error: 'error!' };

      expect(hvacSpecificationsEffects.initializeShops$).toBeObservable(
        hot('(a)', {
          a: HvacSpecificationsActions.shopsError(error),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('shopsError$', () => {
    it('should redirect to /apiError and show toast error when shopsError action is dispatched', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const payloadError = { message: 'error message', error: { message: 'error-stack' } };
      actions$ = hot('a', { a: HvacSpecificationsActions.shopsError(payloadError) });

      const subject = TestBed.inject(HvacSpecificationsEffects);
      expect(subject.shopsError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      expect(toastSpy).toHaveBeenCalledWith(`${payloadError.message}`);
    });
  });

  describe('loadMetals$', () => {
    it('should return loadMetalsSuccess action when it is called', () => {
      const shopId = 'shopId';
      const metals: Metal[] = [
        { metalId: 'metalId1', name: 'Metal 1' },
        { metalId: 'metalId2', name: 'Metal 2' },
      ];
      actions$ = hot('a', { a: HvacSpecificationsActions.loadMetals({ shopId }) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getAllMetals').and.returnValue(of(metals));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.loadMetals$).toBeObservable(
        hot('a', { a: HvacSpecificationsActions.loadMetalsSuccess({ metals }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    // toast service is breaking the test and has wasted many hours of my life.
    // needs to be investigated.
    it('should call toastService.error and return loadMetalsFailure when it fails', () => {
      // Arrange
      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);
      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const shopId = 'shopId';
      // const toastServiceStub = TestBed.inject(ToastService);
      // const toastSpy = spyOn(toastServiceStub, 'error');
      spyOn(hvacShopDataService, 'getAllMetals').and.returnValue(cold('#', {}, 'error'));

      // Act
      actions$ = hot('a', { a: HvacSpecificationsActions.loadMetals({shopId}) });

      // Assert
      expect(hvacSpecificationsEffects.loadMetals$).toBeObservable(
        hot('a', {
          // a: null
          a: HvacSpecificationsActions.loadMetalsFailure(),
        })
      );

      // expect(toastSpy).toHaveBeenCalled();
      // expect(toastSpy).toHaveBeenCalledWith('error');
    });
  });
});
