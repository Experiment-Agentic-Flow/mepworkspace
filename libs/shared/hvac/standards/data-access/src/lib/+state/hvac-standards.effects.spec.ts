import { TestBed, inject } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of } from 'rxjs';
import { ShopDcsService } from '../services/shop-dcs.service';
import * as hvacStandardsActions from './hvac-standards.actions';
import { hot, cold } from 'jest-marbles';
import { HvacStandardsEffects } from './hvac-standards.effects';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Component } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Guid } from 'guid-typescript';
import { HvacStandardsFacade } from './hvac-standards.facade';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import {
  CreateDimensionRequest,
  CreatePressureClassRequest,
  CreateStandardRequest,
  Dimension,
  Gauge,
  Material,
  PressureClass,
  Shape,
  Shop,
  ShopStandard,
  UiStandard,
  UpdateDimensionRequest,
  ReplacePressureClassRequest,
  UpdateStandard,
  CreateShopRequest,
  ProjectStandardResponse,
  UpdateGaugeRequest,
  CreateShopResponse,
} from '@hcworkspace/shared/hvac/standards/model';

@Component({
  template: '',
  standalone: false,
})
class FakeComponent {}

describe('HvacStandardsEffects', () => {
  let actions$;

  beforeEach(() => {
    const shopDcsService: ShopDcsService = <any>{
      getAllShops() {},
      createShop() {},
      createStandard() {},
      getAllMaterials() {},
      editMaterial() {},
      getAllGauges() {},
      getAllShopStandards() {},
      getAllProjectStandards() {},
      getAllPressureClasses() {},
      getAllDimensions() {},
      editStandard() {},
      getDimensions() {},
      editDimension() {},
      editGauge() {},
      createPressureClass() {},
      deleteStandard() {},
      deletePressureClass() {},
      editPressureClass() {},
      deleteDimension() {},
      createDimension() {},
      importShopStandards() {},
    };

    const routes: Routes = [{ path: 'apiError', component: FakeComponent }];
    const toastService: MepToastService = <any>{
      error() {},
      success() {},
      warning() {},
    };

    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        HvacStandardsEffects,
        HvacStandardsFacade,
        { provide: HvacStandardsConfig, useValue: {} },
        { provide: ShopDcsService, useFactory: () => shopDcsService },
        { provide: MepToastService, useFactory: () => toastService },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([HvacStandardsEffects], (hvacStandardsEffects: HvacStandardsEffects) => {
    expect(hvacStandardsEffects).toBeTruthy();
  }));

  describe('createStandard$ effect', () => {
    const standardId = 'standardId';

    const createStandardRequest: CreateStandardRequest = {
      name: 'New dummy standard',
      shopId: 'Dummy Shop Id',
    };

    test.each([
      {
        request: { name: 'New dummy standard', shopId: 'Dummy Shop Id', projectId: 'Dummy Project Id' },
        standard: {
          id: standardId,
          name: createStandardRequest.name,
          projectId: 'Dummy Project Id',
          pressureClasses: [],
        },
      },
      {
        request: { name: 'New dummy standard', shopId: 'Dummy Shop Id' },
        standard: {
          id: standardId,
          name: createStandardRequest.name,
          projectId: undefined,
          pressureClasses: [],
        },
      },
    ])('should return createStandardSuccess with the create standard on success', (testCase) => {
      actions$ = hot('a', { a: hvacStandardsActions.createStandard({ createStandardRequest: testCase.request }) });

      const shopDcsService = TestBed.inject(ShopDcsService);
      jest.spyOn(shopDcsService, 'createStandard').mockReturnValue(of(standardId));

      const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

      expect(hvacStandardsEffects.createStandard$).toSatisfyOnFlush(() => {
        expect(hvacStandardsEffects.createStandard$).toBeObservable(
          hot('a', {
            a: hvacStandardsActions.createStandardSuccess({ standard: testCase.standard }),
          })
        );
        expect(shopDcsService.createStandard).toHaveBeenCalled();
      });
    });

    it('should return createStandardFailure with the error message on failure', () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      actions$ = hot('a', { a: hvacStandardsActions.createStandard({ createStandardRequest: createStandardRequest }) });

      const shopDcsService = TestBed.inject(ShopDcsService);
      const serviceSpy = jest.spyOn(shopDcsService, 'createStandard').mockReturnValue(cold('#', {}, 'error!'));

      const expectedError = { message: 'hvacStandards.standards.createStandardError', error: 'error!' };

      const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

      expect(hvacStandardsEffects.createStandard$).toSatisfyOnFlush(() => {
        expect(hvacStandardsEffects.createStandard$).toBeObservable(
          hot('(a)', {
            a: hvacStandardsActions.createStandardFailure({ payload: expectedError }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
        expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
      });
    });
  });

  describe('editMaterial$ effect', () => {
    const materialId = 'materialId';
    const request = { name: 'Material Name 1' };
    const material = { id: materialId, name: 'New Name' };
    it('should return editMaterialSuccess with the edited material on success', () => {
      actions$ = hot('a', { a: hvacStandardsActions.editMaterial({ payload: { materialId, request } }) });

      const shopDcsService = TestBed.inject(ShopDcsService);
      const serviceSpy = jest.spyOn(shopDcsService, 'editMaterial').mockReturnValue(of(material));

      const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

      expect(hvacStandardsEffects.editMaterial$).toSatisfyOnFlush(() => {
        expect(hvacStandardsEffects.editMaterial$).toBeObservable(
          hot('a', {
            a: hvacStandardsActions.editMaterialSuccess({ payload: material }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should return editMaterialFailure with the error message on failure', () => {
      actions$ = hot('a', { a: hvacStandardsActions.editMaterial({ payload: { materialId, request } }) });
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');
      const shopDcsService = TestBed.inject(ShopDcsService);
      const serviceSpy = jest.spyOn(shopDcsService, 'editMaterial').mockReturnValue(cold('#', {}, 'error!'));
      const expectedError = { message: 'hvacStandards.materials.editMaterialError', error: 'error!' };
      const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

      expect(hvacStandardsEffects.editMaterial$).toSatisfyOnFlush(() => {
        expect(hvacStandardsEffects.editMaterial$).toBeObservable(
          hot('(a)', {
            a: hvacStandardsActions.editMaterialFailure({ payload: expectedError }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
        expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
      });
    });
  });

  describe('editDimension$ effect', () => {
    const dimensionId = 'dimensionId1';
    const dimension: Dimension = {
      id: 'dimensionId1',
      longSideDimension: 1,
      gaugeLabel: 16,
      shape: Shape.Rectangular,
    };
    const request: UpdateDimensionRequest = { ...dimension, longSideDimension: 2, gaugeLabel: 18 };
    it('should return editDimensionSuccess with the edited dimension on success', () => {
      actions$ = hot('a', { a: hvacStandardsActions.editDimension({ payload: { dimensionId, request } }) });

      const shopDcsService = TestBed.inject(ShopDcsService);
      const serviceSpy = jest.spyOn(shopDcsService, 'editDimension').mockReturnValue(of(dimension));

      const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

      expect(hvacStandardsEffects.editDimension$).toSatisfyOnFlush(() => {
        expect(hvacStandardsEffects.editDimension$).toBeObservable(
          hot('a', {
            a: hvacStandardsActions.editDimensionSuccess({ payload: dimension }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should return editDimensionFailure with the error message on failure', () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      actions$ = hot('a', { a: hvacStandardsActions.editDimension({ payload: { dimensionId, request } }) });

      const shopDcsService = TestBed.inject(ShopDcsService);
      const serviceSpy = jest.spyOn(shopDcsService, 'editDimension').mockReturnValue(cold('#', {}, 'error!'));
      const expectedError = { message: 'hvacStandards.dimensions.editDimensionError', error: 'error!' };
      const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

      expect(hvacStandardsEffects.editDimension$).toSatisfyOnFlush(() => {
        expect(hvacStandardsEffects.editDimension$).toBeObservable(
          hot('(a)', {
            a: hvacStandardsActions.editDimensionFailure({ payload: expectedError }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
        expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
      });
    });
  });

  describe('editGauge$ effect', () => {
    const gaugeId = 'gaugeId1';
    const gauge: Gauge = {
      id: 'gaugeId1',
      cost: 1,
      label: 16,
      weight: 1.9999,
    };
    const request: UpdateGaugeRequest = { ...gauge, cost: 2, weight: 18.01 };
    it('should return editGuageSuccess with the edited gauge on success', () => {
      actions$ = hot('a', { a: hvacStandardsActions.editGauge({ payload: { gaugeId, request } }) });

      const shopDcsService = TestBed.inject(ShopDcsService);
      const serviceSpy = jest.spyOn(shopDcsService, 'editGauge').mockReturnValue(of(gauge));
      const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

      expect(hvacStandardsEffects.editGauge$).toSatisfyOnFlush(() => {
        expect(hvacStandardsEffects.editGauge$).toBeObservable(
          hot('a', {
            a: hvacStandardsActions.editGaugeSuccess({ payload: gauge }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should return editGaugeFailure with the error message on failure', () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      actions$ = hot('a', { a: hvacStandardsActions.editGauge({ payload: { gaugeId, request } }) });

      const shopDcsService = TestBed.inject(ShopDcsService);
      const serviceSpy = jest.spyOn(shopDcsService, 'editGauge').mockReturnValue(cold('#', {}, 'error!'));
      const expectedError = { message: 'hvacStandards.materials.editGaugeError', error: 'error!' };
      const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

      expect(hvacStandardsEffects.editGauge$).toSatisfyOnFlush(() => {
        expect(hvacStandardsEffects.editGauge$).toBeObservable(
          hot('(a)', {
            a: hvacStandardsActions.editGaugeFailure({ payload: expectedError }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
        expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
      });
    });
  });

  describe('createPressureClass$ effect', () => {
    const request: CreatePressureClassRequest = { standardId: 'standardId', name: 'Pressure Class Name 1' };
    const pressureClass: PressureClass = { id: 'pressureClassId1', name: 'Pressure Class Name 1' };
    it('should return createPressureClassSuccess with the created pressure class on success', () => {
      actions$ = hot('a', { a: hvacStandardsActions.createPressureClass({ request }) });
      const shopDcsService = TestBed.inject(ShopDcsService);
      const serviceSpy = jest.spyOn(shopDcsService, 'createPressureClass').mockReturnValue(of(pressureClass.id));
      const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

      expect(hvacStandardsEffects.createPressureClass$).toSatisfyOnFlush(() => {
        expect(hvacStandardsEffects.createPressureClass$).toBeObservable(
          hot('a', {
            a: hvacStandardsActions.createPressureClassSuccess({
              pressureClass: pressureClass,
              standardId: request.standardId,
            }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    it('should return createPressureClassFailure with the error message on failure', () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      actions$ = hot('a', { a: hvacStandardsActions.createPressureClass({ request }) });

      const shopDcsService = TestBed.inject(ShopDcsService);
      const serviceSpy = jest.spyOn(shopDcsService, 'createPressureClass').mockReturnValue(cold('#', {}, 'error!'));
      const expectedError = {
        message: 'hvacStandards.standards.pressureClass.createPressureClassError',
        error: 'error!',
      };
      const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

      expect(hvacStandardsEffects.createPressureClass$).toSatisfyOnFlush(() => {
        expect(hvacStandardsEffects.createPressureClass$).toBeObservable(
          hot('(a)', {
            a: hvacStandardsActions.createPressureClassFailure({ payload: expectedError }),
          })
        );
        expect(serviceSpy).toHaveBeenCalled();
        expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
      });
    });

    describe('editStandard$ effect', () => {
      const standardId = 'standardId';
      const updateStandardModel: UpdateStandard = {
        name: 'Standard Name 1',
        projectId: 'Dummy project id',
        pressureClasses: [{ name: 'pressureClass1', id: 'pressureClassId' }],
      };
      const standard: UiStandard = {
        id: standardId,
        name: updateStandardModel.name,
        projectId: updateStandardModel.projectId,
        pressureClasses: updateStandardModel.pressureClasses,
      };
      it('should return editStandardSuccess with the edited standard on success', () => {
        actions$ = hot('a', { a: hvacStandardsActions.editStandard({ payload: { standardId, updateStandardModel } }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'editStandard').mockReturnValue(of(standard));
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.editStandard$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.editStandard$).toBeObservable(
            hot('a', {
              a: hvacStandardsActions.editStandardSuccess({ payload: standard }),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should return editStandardFailure with the error message on failure', () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');

        actions$ = hot('a', { a: hvacStandardsActions.editStandard({ payload: { standardId, updateStandardModel } }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'editStandard').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = { message: 'hvacStandards.standards.editStandardError', error: 'error!' };
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.editStandard$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.editStandard$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.editStandardFailure({ payload: expectedError }),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('initializeShop$', () => {
      const shops: Shop[] = [
        { id: 'shop1Id', name: 'Shop 1', currency: 'DummyCurrency' },
        { id: 'shop2Id', name: 'Shop 2', currency: 'DummyCurrency' },
      ];

      it('should call shopSelectedSuccess action when getShops returns a shop that matches the company name', () => {
        const shopRequest: CreateShopRequest = { name: 'Shop 1', currency: 'DummyCurrency' };
        actions$ = hot('a', { a: hvacStandardsActions.initializeShop({ shopRequest }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllShops').mockReturnValue(of(shops));
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.initializeShop$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.initializeShop$).toBeObservable(
            hot('a', {
              a: hvacStandardsActions.shopSelectedSuccess({ selectedShopId: 'shop1Id', currency: 'DummyCurrency' }),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should call createShop action when getShops does not return a  shop that matches the company name', () => {
        const shopRequest: CreateShopRequest = { name: 'MissingShop', currency: 'DummyCurrency' };
        actions$ = hot('a', { a: hvacStandardsActions.initializeShop({ shopRequest }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllShops').mockReturnValue(of(shops));
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.initializeShop$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.initializeShop$).toBeObservable(
            hot('a', {
              a: hvacStandardsActions.createShop({ createShopRequest: shopRequest }),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should redirect to /apiError when an error occurs on getShops', () => {
        const router = TestBed.inject(Router);
        const routerSpy = jest.spyOn(router, 'navigate');
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');
        const shopRequest: CreateShopRequest = { name: 'DummyShopName', currency: 'DummyCurrency' };

        actions$ = hot('a', { a: hvacStandardsActions.initializeShop({ shopRequest }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllShops').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = { message: 'hvacStandards.shops.getShopsError', error: 'error!' };
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.initializeShop$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.initializeShop$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.shopSelectedFailure(expectedError),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(routerSpy).toHaveBeenCalledWith(['apiError']);
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('createShop$', () => {
      it('should call shopSelectedSuccess action when createShop is successful and returns a shop id', () => {
        actions$ = hot('a', {
          a: hvacStandardsActions.createShop({
            createShopRequest: { name: 'DummyShopName', currency: 'DummyCurrency' },
          }),
        });

        const shopDcsService = TestBed.inject(ShopDcsService);
        let createShopResponse: CreateShopResponse = { shopId: 'dummyShopId' };
        const serviceSpy = jest.spyOn(shopDcsService, 'createShop').mockReturnValue(of(createShopResponse));
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.createShop$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.createShop$).toBeObservable(
            hot('a', {
              a: hvacStandardsActions.shopSelectedSuccess({ selectedShopId: 'dummyShopId', currency: 'DummyCurrency' }),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should redirect to /apiError when an error occurs on createShop', () => {
        const router = TestBed.inject(Router);
        const routerSpy = jest.spyOn(router, 'navigate');
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');

        actions$ = hot('a', {
          a: hvacStandardsActions.createShop({
            createShopRequest: { name: 'DummyShopName', currency: 'DummyCurrency' },
          }),
        });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'createShop').mockReturnValue(cold('#', {}, 'error!'));

        const expectedError = { message: 'hvacStandards.shops.createShopError', error: 'error!' };

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.createShop$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.createShop$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.shopSelectedFailure(expectedError),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(routerSpy).toHaveBeenCalledWith(['apiError']);
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('loadMaterials$', () => {
      it('should return loadMaterialsSuccess action when it is called', () => {
        const shopId = 'shopId';
        const materials: Material[] = [
          { id: 'materialId1', name: 'Material 1' },
          { id: 'materialId2', name: 'Material 2' },
        ];
        actions$ = hot('a', { a: hvacStandardsActions.loadMaterials({ shopId }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllMaterials').mockReturnValue(of(materials));
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.loadMaterials$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.loadMaterials$).toBeObservable(
            hot('a', { a: hvacStandardsActions.loadMaterialsSuccess({ materials }) })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should redirect to /apiError when an error occurs on getAllMaterials', () => {
        const router = TestBed.inject(Router);
        const routerSpy = jest.spyOn(router, 'navigate');
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');

        actions$ = hot('a', { a: hvacStandardsActions.loadMaterials({ shopId: 'shopId' }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllMaterials').mockReturnValue(cold('#', {}, 'error!'));

        const expectedError = { message: 'hvacStandards.materials.loadMaterialsError', error: 'error!' };

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.loadMaterials$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.loadMaterials$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.loadMaterialsFailure(),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(routerSpy).toHaveBeenCalledWith(['apiError']);
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('loadDimensions$', () => {
      const pressureClassId = 'pressureClassId1';
      const shape = Shape.Rectangular;
      it('should return loadDimensionsSuccess action when it is called', () => {
        const dimensions: Dimension[] = [
          { id: 'dimensionId1', longSideDimension: 1, gaugeLabel: 16, shape },
          { id: 'dimensionId2', longSideDimension: 2, gaugeLabel: 16, shape },
        ];
        actions$ = hot('a', { a: hvacStandardsActions.loadDimensions({ pressureClassId }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllDimensions').mockReturnValue(of(dimensions));

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.loadDimensions$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.loadDimensions$).toBeObservable(
            hot('a', { a: hvacStandardsActions.loadDimensionsSuccess({ dimensions }) })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should redirect to /apiError when an error occurs on getAllDimensions', () => {
        const router = TestBed.inject(Router);
        const routerSpy = jest.spyOn(router, 'navigate');
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');

        actions$ = hot('a', { a: hvacStandardsActions.loadDimensions({ pressureClassId }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllDimensions').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = { message: 'hvacStandards.dimensions.loadDimensionsError', error: 'error!' };
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.loadDimensions$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.loadDimensions$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.loadDimensionsFailure(),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(routerSpy).toHaveBeenCalledWith(['apiError']);
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('loadStandards$', () => {
      it('should return loadStandardsSuccess action when it is called with null project id', () => {
        const shopId = 'shopId';
        const projectId = null;
        const shopStandards: ShopStandard[] = [
          {
            id: 'standardId1',
            name: 'Standard 1',
          },
          {
            id: 'standardId2',
            name: 'Standard 2',
          },
        ];
        const standards: UiStandard[] = [
          {
            id: 'standardId1',
            name: 'Standard 1',
            pressureClasses: [{ id: Guid.createEmpty().toString(), name: ' ' }],
          },
          {
            id: 'standardId2',
            name: 'Standard 2',
            pressureClasses: [{ id: Guid.createEmpty().toString(), name: ' ' }],
          },
        ];
        actions$ = hot('a', { a: hvacStandardsActions.loadStandards({ payload: { shopId, projectId: projectId } }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllShopStandards').mockReturnValue(of(shopStandards));
        const guidSpy = jest.spyOn(Guid, 'create').mockReturnValue(Guid.createEmpty());
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.loadStandards$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.loadStandards$).toBeObservable(
            hot('a', { a: hvacStandardsActions.loadStandardsSuccess({ standards }) })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(guidSpy).toHaveBeenCalled();
        });
      });

      it('should redirect to /apiError when an error occurs on getAllShopStandards', () => {
        const router = TestBed.inject(Router);
        const routerSpy = jest.spyOn(router, 'navigate');
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');

        actions$ = hot('a', {
          a: hvacStandardsActions.loadStandards({ payload: { shopId: 'shopId', projectId: null } }),
        });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllShopStandards').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = { message: 'hvacStandards.standards.loadStandardsError', error: 'error!' };
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.loadStandards$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.loadStandards$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.loadStandardsFailure(),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(routerSpy).toHaveBeenCalledWith(['apiError']);
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });

      it('should return loadStandardsSuccess action when it is called with a valid projectId', () => {
        const shopId = 'shopId';
        const projectId = 'projectId';
        const projectStandards: ProjectStandardResponse[] = [
          {
            id: 'standardId1',
            name: 'Standard 1',
          },
          {
            id: 'standardId2',
            name: 'Standard 2',
          },
        ];
        const standards: UiStandard[] = [
          {
            id: 'standardId1',
            name: 'Standard 1',
            projectId: projectId,
            pressureClasses: [{ id: Guid.createEmpty().toString(), name: ' ' }],
          },
          {
            id: 'standardId2',
            name: 'Standard 2',
            projectId: projectId,
            pressureClasses: [{ id: Guid.createEmpty().toString(), name: ' ' }],
          },
        ];
        actions$ = hot('a', { a: hvacStandardsActions.loadStandards({ payload: { shopId, projectId: projectId } }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllProjectStandards').mockReturnValue(of(projectStandards));
        const guidSpy = jest.spyOn(Guid, 'create').mockReturnValue(Guid.createEmpty());

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.loadStandards$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.loadStandards$).toBeObservable(
            hot('a', { a: hvacStandardsActions.loadStandardsSuccess({ standards }) })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(guidSpy).toHaveBeenCalled();
        });
      });

      it('should redirect to /apiError when an error occurs on getAllProjectStandards', () => {
        const router = TestBed.inject(Router);
        const routerSpy = jest.spyOn(router, 'navigate');
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');

        actions$ = hot('a', {
          a: hvacStandardsActions.loadStandards({ payload: { shopId: 'shopId', projectId: 'projectId' } }),
        });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest
          .spyOn(shopDcsService, 'getAllProjectStandards')
          .mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = { message: 'hvacStandards.standards.loadStandardsError', error: 'error!' };
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.loadStandards$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.loadStandards$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.loadStandardsFailure(),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(routerSpy).toHaveBeenCalledWith(['apiError']);
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('importShopStandards$', () => {
      const shopId = 'Dummy shop id';
      const projectId = 'Dummy project id';
      const shopStandardsRequests: CreateStandardRequest[] = [
        {
          name: 'Standard 1',
          projectId,
          shopId,
        },
        {
          name: 'Standard 2',
          projectId,
          shopId,
        },
      ];
      const projectStandards: UiStandard[] = [
        {
          id: 'standardId1',
          name: 'Standard 1',
          pressureClasses: [],
        },
        {
          id: 'standardId2',
          name: 'Standard 2',
          pressureClasses: [],
        },
      ];
      const projectStandard2: UiStandard = {
        name: projectStandards[0].name + ' 1',
        id: projectStandards[0].id,
        pressureClasses: [],
      };
      const projectStandardsImported: ProjectStandardResponse[] = [
        { id: 'Dumy Standard 1', name: 'Dumy Standard 1' },
        { id: 'Dumy Standard 2', name: 'Dumy Standard 2' },
      ];
      const projectStandardImported: ProjectStandardResponse = { id: 'dummy standard id', name: 'dummy standard id' };

      const standardsImported: UiStandard[] = [
        {
          id: 'Dumy Standard 1',
          name: 'Dumy Standard 1',
          projectId: projectId,
          pressureClasses: [{ id: Guid.createEmpty().toString(), name: ' ' }],
        },
        {
          id: 'Dumy Standard 2',
          name: 'Dumy Standard 2',
          projectId: projectId,
          pressureClasses: [{ id: Guid.createEmpty().toString(), name: ' ' }],
        },
      ];
      const standardImported: UiStandard = {
        id: 'dummy standard id',
        name: 'dummy standard id',
        projectId: projectId,
        pressureClasses: [{ id: Guid.createEmpty().toString(), name: ' ' }],
      };

      test.each([
        {
          shopId: shopId,
          projectId: projectId,
          shopStandardsToImport: shopStandardsRequests,
          shopStandardsImported: projectStandardsImported,
          projectStandards: projectStandards,
          successfullyImported: standardsImported,
          errorCalled: 0,
          warnningCalled: 0,
          successCalled: 1,
        },
        {
          shopId: shopId,
          projectId: projectId,
          shopStandardsToImport: shopStandardsRequests,
          shopStandardsImported: projectStandardsImported,
          projectStandards: [...projectStandards, projectStandard2],
          successfullyImported: standardsImported,
          errorCalled: 0,
          warnningCalled: 0,
          successCalled: 1,
        },
        {
          shopId: shopId,
          projectId: projectId,
          shopStandardsToImport: shopStandardsRequests,
          shopStandardsImported: [projectStandardImported, null],
          projectStandards: projectStandards,
          successfullyImported: [standardImported],
          errorCalled: 0,
          warnningCalled: 1,
          successCalled: 0,
        },
      ])('should return loadStandards', (testCase) => {
        actions$ = hot('a', {
          a: hvacStandardsActions.importShopStandards({
            shopId: testCase.shopId,
            projectId: testCase.projectId,
            shopStandardsToImport: shopStandardsRequests,
          }),
        });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSuccessSpy = jest.spyOn(toastServiceStub, 'success');
        const toastErrorSpy = jest.spyOn(toastServiceStub, 'error');
        const toastWarningSpy = jest.spyOn(toastServiceStub, 'warning');
        const guidSpy = jest.spyOn(Guid, 'create').mockReturnValue(Guid.createEmpty());
        const serviceSpyImportStandards = jest
          .spyOn(shopDcsService, 'importShopStandards')
          .mockReturnValue(of(testCase.shopStandardsImported));
        const facade = TestBed.inject(HvacStandardsFacade);
        facade.standards$ = of(testCase.projectStandards);

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.importShopStandards$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.importShopStandards$).toBeObservable(
            hot('a', {
              a: hvacStandardsActions.importShopStandardsSuccess({
                standards: testCase.successfullyImported,
              }),
            })
          );
          expect(serviceSpyImportStandards).toHaveBeenCalled();
          expect(toastSuccessSpy).toHaveBeenCalledTimes(testCase.successCalled);
          expect(toastErrorSpy).toHaveBeenCalledTimes(testCase.errorCalled);
          expect(toastWarningSpy).toHaveBeenCalledTimes(testCase.warnningCalled);
        });
      });

      it('should return importStandardsFailure with error toast', () => {
        actions$ = hot('a', {
          a: hvacStandardsActions.importShopStandards({
            shopId: shopId,
            projectId: projectId,
            shopStandardsToImport: shopStandardsRequests,
          }),
        });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastErrorSpy = jest.spyOn(toastServiceStub, 'error');
        const serviceSpyImportStandards = jest
          .spyOn(shopDcsService, 'importShopStandards')
          .mockReturnValue(of([null, null]));
        const facade = TestBed.inject(HvacStandardsFacade);
        facade.standards$ = of(projectStandards);

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.importShopStandards$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.importShopStandards$).toBeObservable(
            hot('a', {
              a: hvacStandardsActions.importShopStandardsFailure(),
            })
          );
          expect(serviceSpyImportStandards).toHaveBeenCalled();
          expect(toastErrorSpy).toHaveBeenCalledTimes(1);
        });
      });

      it('should return importStandardsFailure with the error message on failure', () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');
        actions$ = hot('a', {
          a: hvacStandardsActions.importShopStandards({
            shopId,
            projectId,
            shopStandardsToImport: shopStandardsRequests,
          }),
        });
        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'importShopStandards').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = { message: 'hvacStandards.standards.importStandardsError', error: 'error!' };
        const facade = TestBed.inject(HvacStandardsFacade);
        facade.standards$ = of([]);

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.importShopStandards$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.importShopStandards$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.importShopStandardsFailure(),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('loadPressureClasses$', () => {
      it('should return loadPressureClassesSuccess action when it is called', () => {
        const standardId = 'standardId';
        const pressureClasses: PressureClass[] = [{ name: 'pressureClass1', id: 'pressureClassId' }];

        actions$ = hot('a', { a: hvacStandardsActions.loadPressureClasses({ standardId }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllPressureClasses').mockReturnValue(of(pressureClasses));

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.loadPressureClasses$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.loadPressureClasses$).toBeObservable(
            hot('a', { a: hvacStandardsActions.loadPressureClassesSuccess({ standardId, pressureClasses }) })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should redirect to /apiError when an error occurs on getAllPressureClasses', () => {
        const router = TestBed.inject(Router);
        const routerSpy = jest.spyOn(router, 'navigate');
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');

        actions$ = hot('a', { a: hvacStandardsActions.loadPressureClasses({ standardId: 'standardId' }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllPressureClasses').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = { message: 'hvacStandards.standards.loadStandardError', error: 'error!' };
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.loadPressureClasses$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.loadPressureClasses$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.loadPressureClassesFailure(),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(routerSpy).toHaveBeenCalledWith(['apiError']);
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('deleteStandard$', () => {
      it('should return deleteStandardSuccess action when it is called', () => {
        const standardId = 'standardId';
        const standard = { id: standardId } as UiStandard;
        actions$ = hot('a', { a: hvacStandardsActions.deleteStandard({ standard }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'deleteStandard').mockReturnValue(of(standardId));
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.deleteStandard$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.deleteStandard$).toBeObservable(
            hot('a', { a: hvacStandardsActions.deleteStandardSuccess({ standardId }) })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should return deleteStandardFailure with the error message on failure', () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');
        const standardId = 'standardId';
        const standard = { id: standardId } as UiStandard;

        actions$ = hot('a', { a: hvacStandardsActions.deleteStandard({ standard }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'deleteStandard').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = { message: 'hvacStandards.standards.deleteStandardError', error: 'error!' };
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.deleteStandard$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.deleteStandard$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.deleteStandardFailure(),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('deletePressureClass$', () => {
      it('should return deletePressureClassSuccess action when it is called', () => {
        const pressureClassId = 'pressureClassId';
        actions$ = hot('a', { a: hvacStandardsActions.deletePressureClass({ pressureClassId }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'deletePressureClass').mockReturnValue(of(pressureClassId));
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.deletePressureClass$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.deletePressureClass$).toBeObservable(
            hot('a', { a: hvacStandardsActions.deletePressureClassSuccess({ pressureClassId }) })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should return deletePressureClassFailure with the error message on failure', () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');
        const pressureClassId = 'pressureClassId';

        actions$ = hot('a', { a: hvacStandardsActions.deletePressureClass({ pressureClassId }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'deletePressureClass').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = {
          message: 'hvacStandards.standards.pressureClass.deletePressureClassError',
          error: 'error!',
        };
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.deletePressureClass$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.deletePressureClass$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.deletePressureClassFailure(),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('editPressureClass$', () => {
      const pressureClassId = 'pressureClassId1';
      const pressureClass: PressureClass = { id: 'pressureClassId1', name: 'pressureClass1' };
      const request: ReplacePressureClassRequest = { name: 'pressureClass2' };
      it('should return editPressureClassSuccess with the edited pressureClass on success', () => {
        actions$ = hot('a', { a: hvacStandardsActions.editPressureClass({ payload: { pressureClassId, request } }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'editPressureClass').mockReturnValue(of(pressureClass));
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.editPressureClass$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.editPressureClass$).toBeObservable(
            hot('a', {
              a: hvacStandardsActions.editPressureClassSuccess({ payload: pressureClass }),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should return editPressureClassFailure with the error message on failure', () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');

        actions$ = hot('a', { a: hvacStandardsActions.editPressureClass({ payload: { pressureClassId, request } }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'editPressureClass').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = {
          message: 'hvacStandards.standards.pressureClass.editPressureClassError',
          error: 'error!',
        };
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.editPressureClass$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.editPressureClass$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.editPressureClassFailure({ payload: expectedError }),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('deleteDimension$', () => {
      it('should return deleteDimensionSuccess action when it is called', () => {
        const dimensionId = 'dimensionId';
        actions$ = hot('a', { a: hvacStandardsActions.deleteDimension({ dimensionId }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'deleteDimension').mockReturnValue(of(dimensionId));

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.deleteDimension$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.deleteDimension$).toBeObservable(
            hot('a', { a: hvacStandardsActions.deleteDimensionSuccess({ dimensionId }) })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should return deleteDimensionFailure with the error message on failure', () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');
        const dimensionId = 'dimensionId';

        actions$ = hot('a', { a: hvacStandardsActions.deleteDimension({ dimensionId }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'deleteDimension').mockReturnValue(cold('#', {}, 'error!'));

        const expectedError = { message: 'hvacStandards.dimensions.deleteDimensionError', error: 'error!' };

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.deleteDimension$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.deleteDimension$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.deleteDimensionFailure(),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('createDimension$', () => {
      const dimension: Dimension = {
        id: 'dimensionId1',
        longSideDimension: 1,
        gaugeLabel: 1,
        shape: Shape.Rectangular,
      };
      const request: CreateDimensionRequest = {
        longSideDimension: 1,
        gaugeLabel: 1,
        shape: Shape.Rectangular,
        pressureClassId: 'pressureClassId1',
      };

      it('should return createDimensionSuccess with the created dimension on success', () => {
        actions$ = hot('a', { a: hvacStandardsActions.createDimension({ request }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'createDimension').mockReturnValue(of('dimensionId1'));
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.createDimension$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.createDimension$).toBeObservable(
            hot('a', {
              a: hvacStandardsActions.createDimensionSuccess({ payload: dimension }),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should return createDimensionFailure with the error message on failure', () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');

        actions$ = hot('a', { a: hvacStandardsActions.createDimension({ request }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'createDimension').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = {
          message: 'hvacStandards.dimensions.createDimensionError',
          error: 'error!',
        };

        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.createDimension$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.createDimension$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.createDimensionFailure({ payload: expectedError }),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });

    describe('setSelectedMaterial$ effect', () => {
      const materialId = 'materialId';
      const gauges: Gauge[] = [
        { id: 'gauge1Id', label: 16, cost: 1.0, weight: 1.0 },
        { id: 'gauge2Id', label: 12, cost: 2.0, weight: 2.0 },
      ];
      it('should return loadGaugesSuccess when a material is selected', () => {
        actions$ = hot('a', { a: hvacStandardsActions.setSelectedMaterial({ materialId: materialId }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllGauges').mockReturnValue(of(gauges));
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.setSelectedMaterial$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.setSelectedMaterial$).toBeObservable(
            hot('a', {
              a: hvacStandardsActions.loadGaugesSuccess({ gauges }),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
        });
      });

      it('should do nothing when an undefined material is set', () => {
        actions$ = hot('a', { a: hvacStandardsActions.setSelectedMaterial({ materialId: undefined }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllGauges').mockReturnValue(of(gauges));

        expect(serviceSpy).not.toHaveBeenCalled();
      });

      it('should return loadGaugesFailure with the error message on failure', () => {
        const toastServiceStub = TestBed.inject(MepToastService);
        const toastSpy = jest.spyOn(toastServiceStub, 'error');

        actions$ = hot('a', { a: hvacStandardsActions.setSelectedMaterial({ materialId: materialId }) });

        const shopDcsService = TestBed.inject(ShopDcsService);
        const serviceSpy = jest.spyOn(shopDcsService, 'getAllGauges').mockReturnValue(cold('#', {}, 'error!'));
        const expectedError = { message: 'hvacStandards.materials.loadGaugesError', error: 'error!' };
        const hvacStandardsEffects = TestBed.inject(HvacStandardsEffects);

        expect(hvacStandardsEffects.setSelectedMaterial$).toSatisfyOnFlush(() => {
          expect(hvacStandardsEffects.setSelectedMaterial$).toBeObservable(
            hot('(a)', {
              a: hvacStandardsActions.loadGaugesFailure(),
            })
          );
          expect(serviceSpy).toHaveBeenCalled();
          expect(toastSpy).toHaveBeenCalledWith(expectedError.message);
        });
      });
    });
  });
});
