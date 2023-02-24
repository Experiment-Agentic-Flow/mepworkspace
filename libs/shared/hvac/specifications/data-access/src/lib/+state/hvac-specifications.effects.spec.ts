import { TestBed, inject } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of } from 'rxjs';
import { HvacShopDataService } from '../services/hvac-shop-data.service';
import { initializeShop, createShop, shopSelectedSuccess, shopsError } from './hvac-specifications.actions';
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

  describe('initializeShop$', () => {
    it('should call shopSelectedSuccess action when getAllShops returns a shop that matches the company name', () => {
      const shops: Shop[] = [
        { 'shopId': 'shop1Id', 'name': 'Shop 1' },
        { 'shopId': 'shop2Id', 'name': 'Shop 2' },
      ];
      actions$ = hot('a', { a: initializeShop({companyName : 'Shop 1'})});

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getAllShops').and.returnValue(of(shops));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.initializeShop$).toBeObservable(
        hot('a', { 
          a: shopSelectedSuccess({selectedShopId: 'shop1Id', shops})
        }));
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call createShop action when getAllShops does not return a  shop that matches the company name', () => {
      const shops: Shop[] = [
        { 'shopId': 'shop1Id', 'name': 'Shop 1' },
        { 'shopId': 'shop2Id', 'name': 'Shop 2' },
      ];
      actions$ = hot('a', { a: initializeShop({companyName : 'MissingShop'})});

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getAllShops').and.returnValue(of(shops));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.initializeShop$).toBeObservable(
        hot('a', { 
          a: createShop({companyName: 'MissingShop'})
        }));
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call shopsError action when an error occurs', () => {
      actions$ = hot('a', { a: initializeShop({companyName : 'DummyCustomerName'}) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'getAllShops').and.returnValue(cold('#', {}, 'error!'));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      const error = { message: 'Failed to initialize shops', error: 'error!' };

      expect(hvacSpecificationsEffects.initializeShop$).toBeObservable(
        hot('(a)', {
          a: shopsError(error),
        }));
      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('createShop$', () => {
    it('should call shopSelectedSuccess action when createShop is successful and returns a shop id', () => {
      actions$ = hot('a', { a: createShop({companyName : 'DummyShopName'})});

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'createShop').and.returnValue(of("dummyShopId"));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      expect(hvacSpecificationsEffects.createShop$).toBeObservable(
        hot('a', { 
          a: shopSelectedSuccess({selectedShopId: 'dummyShopId', shops: null}) // TODO delete shops when not needed anymore for debugging
        }));
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call shopsError action when an error occurs', () => {
      actions$ = hot('a', { a: createShop({companyName : 'DummyShopName'}) });

      const hvacShopDataService = TestBed.inject(HvacShopDataService);
      const serviceSpy = spyOn(hvacShopDataService, 'createShop').and.returnValue(cold('#', {}, 'error!'));

      const hvacSpecificationsEffects = TestBed.inject(HvacSpecificationsEffects);

      const error = { message: 'Failed to initialize shops', error: 'error!' };

      expect(hvacSpecificationsEffects.createShop$).toBeObservable(
        hot('(a)', {
          a: shopsError(error),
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
      actions$ = hot('a', { a: shopsError(payloadError) });

      const subject = TestBed.inject(HvacSpecificationsEffects);
      expect(subject.shopsError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      expect(toastSpy).toHaveBeenCalledWith("Error encountered while initializing the shop. Please Try Again Later. Error message: " + payloadError.message);
    });
  });
});
