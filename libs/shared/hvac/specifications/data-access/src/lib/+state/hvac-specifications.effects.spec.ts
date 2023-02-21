import { TestBed, inject } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of } from 'rxjs';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import * as HvacSpecificationsActions from './hvac-specifications.actions';
import { cold, hot } from 'jasmine-marbles';
import { HvacSpecificationsEffects } from './hvac-specifications.effects';
import { Shop } from '@hcworkspace/shared/hvac/specifications/model';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { HvacSpecificationsConfig } from '../config/hvac-specifications.config';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Component } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Component({ template: '' })
class FakeComponent {}

describe('HvacSpecificationsEffects', () => {
  let actions$;

  beforeEach(() => {
    const hvacShopDataService: HvacShopDataService = <any>{
      getAllShops() {},
      createShop() {},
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

  it('should be created', inject([HvacSpecificationsEffects], (hvacSpecificationsEffects: HvacSpecificationsEffects) => {
    expect(hvacSpecificationsEffects).toBeTruthy();
  }));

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
        { "shopId": "shop1Id", "name": "Shop 1" },
        { "shopId": "shop2Id", "name": "Shop 2" },
      ];
      actions$ = hot('a', { a: HvacSpecificationsActions.initializeShops('DummyCustomerName') });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getAllShops').and.returnValue(of(shops));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.initializeShops$).toBeObservable(
        hot('a', { a: HvacSpecificationsActions.shopSelectedSuccess('DummyCustomerName', shops) }));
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
        }));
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
});
