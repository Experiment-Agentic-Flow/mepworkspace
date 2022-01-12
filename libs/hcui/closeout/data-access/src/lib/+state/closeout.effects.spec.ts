import * as CloseoutActions from './closeout.actions';
import { CloseoutEffects } from './closeout.effects';
import { CloseoutFacade } from './closeout.facade';
import { CloseoutService } from '../services/closeout.service';
import { DataPersistence } from '@nrwl/angular';
import { EffectsModule } from '@ngrx/effects';
import { LaborSection } from './closeout.reducer';
import { NxModule } from '@nrwl/angular';
import { Observable, of, throwError } from 'rxjs';
import { StoreModule } from '@ngrx/store';
import { TestBed } from '@angular/core/testing';
import { cold, hot } from 'jasmine-marbles';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import {
  AllLaborPayloadModel,
  BreakdownsPayload,
  FinalPricingAdjustmentResponse,
  FinalPricingPayloadModel,
  FinalPricingTOMmodel,
  LaborPricingModel,
  MaterialPricingModel,
  RentalEquipmentPricingModel,
} from '../models';
import { HttpErrorResponse } from '@angular/common/http';

describe('CloseoutEffects', () => {
  let actions: Observable<any>;
  let effects: CloseoutEffects;

  let closeoutServiceStub: CloseoutService;

  beforeEach(() => {
    const fp: FinalPricingPayloadModel = <any>{
      id: 'id-1',
      estimateId: 'est-1',
    };

    const initialState = {
      closeout: {
        labor: null,
        equipment: null,
        generalExpense: null,
        sub: {
          groups: [
            {
              subContractors: [{ id: 'sub-1' }],
            },
          ],
        },
        finalPricing: fp,
        materialPricing: null,
        laborPricing: null,
        rentalEquipmentPricing: null,
        subContractorPricing: null,
        breakdown: null,
        laborLoaded: false,
        equipmentLoaded: false,
        generalExpenseLoaded: false,
        subLoaded: false,
        finalPricingLoaded: false,
        breakdownLoaded: false,
        rentalEquipmentAdjusted: false,
        generalExpenseAdjusted: false,
        subcontractorAdjusted: false,
      },
      estimates: { selectedId: 'est-1' },
    };

    closeoutServiceStub = <any>{
      initCloseData() {
        return of();
      },
      getAllLaborTotals() {
        return of();
      },
      getLabor() {},
      getColumns() {
        return of();
      },
      adjustRentalEquipment() {
        return of();
      },
      adjustGeneralExpense() {
        return of();
      },
      adjustSubContractor() {
        return of();
      },
      updateFinalPricingTotals() {
        return of();
      },
      updateMaterialPricing() {
        return of();
      },
      updateLaborPricing() {
        return of();
      },
      getTotalLabor() {
        return of();
      },
      saveLabor() {
        return of();
      },
      getEquipment() {
        return of();
      },
      saveEquipment() {
        return of();
      },
      getGeneralExpense() {
        return of();
      },
      saveGeneralExpense() {
        return of();
      },
      getSub() {
        return of();
      },
      saveSub() {
        return of();
      },
      getFinalPricing() {
        return of();
      },
      getFinalPricingUsingLineItemData() {
        return of();
      },
      saveFinalPricing() {
        return of();
      },
      getBreakdown() {
        return of();
      },
      saveBreakdown() {
        return of();
      },
      getTotalLaborUsingLineItemData() {
        return of();
      },
      getTotalLaborFromLineItem() {
        return of();
      },
      getTotalPriceFromLineItem() {
        return of();
      },
      getLaborDetailFromLineItem() {
        return of();
      },
      getBreakdownUsingLineItemData() {
        return of();
      },
      saveBreakdownUsingLineItemData() {
        return of();
      },
      saveLaborUsingLineItemData() {
        return of();
      },
      updateMaterialPricingUsingLineItemData() {
        return of();
      },
      updateLaborPricingUsingLineItemData() {
        return of();
      },
      adjustRentalEquipmentUsingLineItemData() {
        return of();
      },
      adjustGeneralExpenseUsingLineItemData() {
        return of();
      },
      adjustSubContractorUsingLineItemData() {
        return of();
      },
      updateFinalPricingTotalsUsingLineItemData() {
        return of();
      },
    };

    const closeoutFacadeStub: CloseoutFacade = <any>{
      closeoutState$: of(<any>{}),
      raiseApiError: function () {},
      breakdown$: of(<any>{}),
      finalPricing$: of(<any>{}),
      labor$: of(<any>{}),
      get lineItemTotalLabor$() {
        return of(100);
      },
      get lineItemTotalPrice$() {
        return of(100);
      },
      get lineItemDrawingBreakdowns$() {
        return of([]);
      },
      get lineItemWbsBreakdowns$() {
        return of([]);
      },
      sub$: of(<any>{
        groups: [{ id: 1, subContractors: [{ id: 11 }] }, { id: 2 }, { id: 3 }],
      }),
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CloseoutEffects,
        DataPersistence,
        { provide: CloseoutService, useFactory: () => closeoutServiceStub },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        provideMockActions(() => actions),
        provideMockStore({ initialState }),
      ],
    });

    effects = TestBed.inject(CloseoutEffects);
  });

  describe('Load Closeout', () => {
    it('should load labour', () => {
      const closeoutService = TestBed.inject(CloseoutService) as jasmine.SpyObj<CloseoutService>;
      spyOn(closeoutService, 'getLabor').and.returnValue(of({ id: 'mock' }));

      actions = hot('-a-|', { a: new CloseoutActions.LoadLabor() });

      expect(effects.loadLabor$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LaborLoaded(<any>{ id: 'mock' }) })
      );
    });

    it('should handle load labour error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getLabor = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.LoadLabor() });

      expect(effects.loadLabor$).toBeObservable(hot('-a-|', { a: new CloseoutActions.LaborLoadError('error') }));
    });
  });

  describe('loadTotalLaborFromLineItem$', () => {
    it('should call getTotalLaborFromLineItem() method and dispatch loadTotalLaborFromLineItemSuccess() action when service result is valid', () => {
      const closeoutService = TestBed.inject(CloseoutService) as jasmine.SpyObj<CloseoutService>;
      const serviceSpy = spyOn(closeoutService, 'getTotalLaborFromLineItem').and.returnValue(of(0));

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalLaborFromLineItem('test') });

      expect(effects.loadTotalLaborFromLineItem$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LoadTotalLaborFromLineItemSuccess(0) })
      );
      expect(serviceSpy).toHaveBeenCalledWith('test');
    });

    it('should dispatch loadLineItemError action when there is an error thrown by closeoutService.loadTotalLaborFromLineItem()', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getTotalLaborFromLineItem = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalLaborFromLineItem('test') });

      expect(effects.loadTotalLaborFromLineItem$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LoadLineItemError('error') })
      );
    });
  });

  describe('loadTotalPriceFromLineItem$', () => {
    it('should call getTotalPriceFromLineItem() method and dispatch loadTotalPriceFromLineItemSuccess() action when service result is valid', () => {
      const closeoutService = TestBed.inject(CloseoutService) as jasmine.SpyObj<CloseoutService>;
      const serviceSpy = spyOn(closeoutService, 'getTotalPriceFromLineItem').and.returnValue(of(0));

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalPriceFromLineItem('test') });

      expect(effects.loadTotalPriceFromLineItem$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LoadTotalPriceFromLineItemSuccess(0) })
      );
      expect(serviceSpy).toHaveBeenCalledWith('test');
    });

    it('should dispatch loadLineItemError action when there is an error thrown by closeoutService.getTotalPriceFromLineItem()', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getTotalPriceFromLineItem = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalPriceFromLineItem('test') });

      expect(effects.loadTotalPriceFromLineItem$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LoadLineItemError('error') })
      );
    });
  });

  describe('loadLaborDetailFromLineItem$', () => {
    it('should call getLaborDetailFromLineItem() method and dispatch loadLaborDetailFromLineItemSuccess() action when service result is valid', () => {
      const closeoutService = TestBed.inject(CloseoutService) as jasmine.SpyObj<CloseoutService>;
      const serviceSpy = spyOn(closeoutService, 'getLaborDetailFromLineItem').and.returnValue(
        of({ item1: [], item2: [] })
      );

      actions = hot('-a-|', { a: new CloseoutActions.LoadLaborDetailFromLineItem('test') });

      expect(effects.loadLaborDetailFromLineItem$).toBeObservable(
        hot('-a-|', {
          a: new CloseoutActions.LoadLaborDetailFromLineItemSuccess({ drawingBreakdowns: [], wbsBreakdowns: [] }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledWith('test');
    });

    it('should dispatch loadLineItemError action when there is an error thrown by closeoutService.getLaborDetailFromEstimateLineItem()', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getLaborDetailFromLineItem = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.LoadLaborDetailFromLineItem('test') });

      expect(effects.loadLaborDetailFromLineItem$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LoadLineItemError('error') })
      );
    });
  });

  describe('adjustments$', () => {
    it('should update rental equipment', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'adjustRentalEquipment').and.returnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateRentalEquipmentPricingModel(data) });

      expect(effects.updateRentalEquipmentFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.RentalEquipmentUpdated(response) })
      );
    });

    it('should handle update rental equipment error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.adjustRentalEquipment = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateRentalEquipmentPricingModel(<any>{}) });

      expect(effects.updateRentalEquipmentFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError('error') })
      );
    });

    it('should update general expense', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'adjustGeneralExpense').and.returnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateGeneralExpensePricingModel(data) });

      expect(effects.updateGeneralExpenseFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.GeneralExpenseUpdated(response) })
      );
    });

    it('should handle update general expense error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.adjustGeneralExpense = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateGeneralExpensePricingModel(<any>{}) });

      expect(effects.updateGeneralExpenseFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError('error') })
      );
    });

    it('should update subcontractor', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'adjustSubContractor').and.returnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateSubContractorsPricingModel(data) });

      expect(effects.updateSubContractorsFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.SubContractorUpdated(response) })
      );
    });

    it('should handle update subcontractor error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.adjustSubContractor = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateSubContractorsPricingModel(<any>{}) });

      expect(effects.updateSubContractorsFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError('error') })
      );
    });

    it('should update project totals', () => {
      const data: FinalPricingPayloadModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };

      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'updateFinalPricingTotals').and.returnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateTotals(data) });

      expect(effects.updateFinalPricingTotals$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.FinalPricingTotalsUpdated(response) })
      );
    });

    it('should handle update projected totals error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.updateFinalPricingTotals = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateTotals(<any>{}) });

      expect(effects.updateFinalPricingTotals$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError('error') })
      );
    });

    it('should update material final pricing', () => {
      const data: MaterialPricingModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'updateMaterialPricing').and.returnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateMaterialPricingModel(data) });

      expect(effects.updateMaterialFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.MaterialPricingUpdated(response) })
      );
    });

    it('should handle update material final pricing error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.updateMaterialPricing = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateMaterialPricingModel(<any>{}) });

      expect(effects.updateMaterialFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError('error') })
      );
    });

    it('should update labor final pricing', () => {
      const data: LaborPricingModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'updateLaborPricing').and.returnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateLaborPricingModel(data) });

      expect(effects.updateLaborFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LaborPricingUpdated(response) })
      );
    });

    it('should handle update labor final pricing error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.updateLaborPricing = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateLaborPricingModel(<any>{}) });

      expect(effects.updateLaborFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError('error') })
      );
    });

    it('should load total labor', () => {
      const response: AllLaborPayloadModel = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getTotalLabor').and.returnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalLabor() });
      expect(effects.loadTotalLabor$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.TotalLaborLoaded(response) })
      );
    });

    it('should handle load total labor error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getTotalLabor = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalLabor() });

      expect(effects.loadTotalLabor$).toBeObservable(hot('-a-|', { a: new CloseoutActions.LaborLoadError('error') }));
    });

    it('should load total labor using line item data', () => {
      const response: AllLaborPayloadModel = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getTotalLaborUsingLineItemData').and.returnValue(of(response));

      const payload: BreakdownsPayload = {
        wbsBreakdowns: [],
        drawingBreakdowns: [],
        systemBreakdowns: [],
        totalLabor: 0,
        totalPrice: 0,
      };

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalLaborUsingLineItemData(payload) });
      expect(effects.loadTotalLaborUsingLineItemData$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.TotalLaborLoaded(response) })
      );
    });

    it('should handle load total labor using estimate line item error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getTotalLaborUsingLineItemData = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      const payload: BreakdownsPayload = {
        wbsBreakdowns: [],
        drawingBreakdowns: [],
        systemBreakdowns: [],
        totalLabor: 0,
        totalPrice: 0,
      };

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalLaborUsingLineItemData(payload) });

      expect(effects.loadTotalLaborUsingLineItemData$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LaborLoadError('error') })
      );
    });

    it('should save labor', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.CreateLaborPayloadModel(<any>{}) });

      expect(effects.saveLabor$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateLaborPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle save labor error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveLabor = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.CreateLaborPayloadModel(<any>{}) });

      expect(effects.saveLabor$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateEquipmentPayloadModelSaveError('error') })
      );
    });

    it('should start Direct labor review', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.StartLabor(LaborSection.Direct) });

      expect(effects.startReview$).toBeObservable(
        hot('-a', { a: new CloseoutActions.LaborStarted(LaborSection.Direct) })
      );
    });

    it('should handle start Direct labor review error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveLabor = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.StartLabor(LaborSection.Direct) });

      expect(effects.startReview$).toBeObservable(hot('-a-|', { a: new CloseoutActions.LaborStartedError('error') }));
    });

    it('should start Breakdown labor review', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.StartLabor(LaborSection.Breakdown) });

      expect(effects.startReview$).toBeObservable(
        hot('-a', { a: new CloseoutActions.LaborStarted(LaborSection.Breakdown) })
      );
    });

    it('should handle start Breakdown labor review error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveLabor = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.StartLabor(LaborSection.Breakdown) });

      expect(effects.startReview$).toBeObservable(hot('-a-|', { a: new CloseoutActions.LaborStartedError('error') }));
    });

    it('should start Indirect labor review', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.StartLabor(LaborSection.Indirect) });

      expect(effects.startReview$).toBeObservable(
        hot('-a', { a: new CloseoutActions.LaborStarted(LaborSection.Indirect) })
      );
    });

    it('should handle start Indirect labor review error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveLabor = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.StartLabor(LaborSection.Indirect) });

      expect(effects.startReview$).toBeObservable(hot('-a-|', { a: new CloseoutActions.LaborStartedError('error') }));
    });

    it('should load equipment', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getEquipment').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.LoadEquipment() });

      expect(effects.loadEquipment$).toBeObservable(hot('-a', { a: new CloseoutActions.EquipmentLoaded(response) }));
    });

    it('should handle load equipment error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getEquipment = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.LoadEquipment() });

      expect(effects.loadEquipment$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.EquipmentLoadError('error') })
      );
    });

    it('should save equipment', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveEquipment').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.CreateEquipmentPayloadModel(<any>{}) });

      expect(effects.saveEquipment$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateEquipmentPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle save equipment error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveEquipment = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.CreateEquipmentPayloadModel(<any>{}) });

      expect(effects.saveEquipment$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateEquipmentPayloadModelSaveError('error') })
      );
    });

    it('should load general expense', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getGeneralExpense').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.LoadGeneralExpense() });

      expect(effects.loadGeneralExpenses$).toBeObservable(
        hot('-a', { a: new CloseoutActions.GeneralExpenseLoaded(response) })
      );
    });

    it('should handle load general expense error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getGeneralExpense = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.LoadGeneralExpense() });

      expect(effects.loadGeneralExpenses$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.GeneralExpenseLoadError('error') })
      );
    });

    it('should save general expense', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveGeneralExpense').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.CreateGeneralExpensePayloadModel(<any>{}) });

      expect(effects.saveGeneralExpense$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateGeneralExpensePayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle save general expense error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveGeneralExpense = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.CreateGeneralExpensePayloadModel(<any>{}) });

      expect(effects.saveGeneralExpense$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateGeneralExpensePayloadModelSaveError('error') })
      );
    });

    it('should load subcontractors', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getSub').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.LoadSub() });

      expect(effects.loadSub$).toBeObservable(hot('-a', { a: new CloseoutActions.SubLoaded(response) }));
    });

    it('should handle load subcontractors error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getSub = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.LoadSub() });

      expect(effects.loadSub$).toBeObservable(hot('-a-|', { a: new CloseoutActions.SubLoadError('error') }));
    });

    it('should save subcontractors', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveSub').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.CreateSubPayloadModel(<any>{}) });

      expect(effects.saveSub$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateSubPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle save subcontractors error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveSub = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.CreateSubPayloadModel(<any>{}) });

      expect(effects.saveSub$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateSubPayloadModelSaveError('error') })
      );
    });

    [{ id: 2 }, { id: 5 }].forEach((testData) => {
      it('should update subcontractors', () => {
        const response = <any>{};
        const closeoutService = TestBed.inject(CloseoutService);
        spyOn(closeoutService, 'saveSub').and.returnValue(of(response));

        actions = hot('-a', { a: new CloseoutActions.UpdateSubPayloadModel(<any>{ id: testData.id }) });

        expect(effects.updateSub$).toBeObservable(
          hot('-(ab)', {
            a: new CloseoutActions.CreateSubPayloadModelSaved(<any>{}),
            b: new CloseoutActions.LoadFinalPricing(),
          })
        );
      });
    });

    it('should handle update subcontractors error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveSub = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateSubPayloadModel(<any>{}) });

      expect(effects.updateSub$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateSubPayloadModelSaveError('error') })
      );
    });

    it('should update subcontractor quote', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveSub').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.UpdateQuoteSubPayloadModel(<any>{ id: 'sub-1' }) });

      expect(effects.updateQuote$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateSubPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle update subcontractor quote error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveSub = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateQuoteSubPayloadModel(<any>{}) });

      expect(effects.updateQuote$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateSubPayloadModelSaveError('error') })
      );
    });

    it('should load final pricing', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getFinalPricing').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.LoadFinalPricing() });

      expect(effects.loadFinalPricing$).toBeObservable(
        hot('-a', { a: new CloseoutActions.FinalPricingLoaded(response) })
      );
    });

    it('should handle load final pricing error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getFinalPricing = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.LoadFinalPricing() });

      expect(effects.loadFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.FinalPricingLoadError('error') })
      );
    });

    it('should load final pricin using line item data', () => {
      const estimateId = 'test';
      const lineItemPayload: BreakdownsPayload = {
        wbsBreakdowns: [],
        drawingBreakdowns: [],
        systemBreakdowns: [],
        totalLabor: 0,
        totalPrice: 0,
      };
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getFinalPricingUsingLineItemData').and.returnValue(of(response));

      actions = hot('-a', { a: CloseoutActions.loadFinalPricingUsingLineItem({ estimateId, lineItemPayload }) });

      expect(effects.loadFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: new CloseoutActions.FinalPricingLoaded(response) })
      );
    });

    it('should handle load final pricing using line item data error', () => {
      const estimateId = 'test';
      const lineItemPayload: BreakdownsPayload = {
        wbsBreakdowns: [],
        drawingBreakdowns: [],
        systemBreakdowns: [],
        totalLabor: 0,
        totalPrice: 0,
      };
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getFinalPricingUsingLineItemData = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: CloseoutActions.loadFinalPricingUsingLineItem({ estimateId, lineItemPayload }) });

      expect(effects.loadFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.FinalPricingLoadError('error') })
      );
    });

    [{ id: 2 }, { id: 5 }].forEach((testData) => {
      it('should update final pricing', () => {
        const response = <any>{};
        const closeoutService = TestBed.inject(CloseoutService);
        spyOn(closeoutService, 'saveFinalPricing').and.returnValue(of(response));

        actions = hot('-a', { a: new CloseoutActions.CreateFinalPricingPayloadModel(<any>{ id: testData.id }) });

        expect(effects.updateFinalPricing$).toBeObservable(
          hot('-(a)', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaved(<any>{}) })
        );
      });
    });

    it('should handle update finaly pricing error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveFinalPricing = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModel(<any>{}) });

      expect(effects.updateFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError('error') })
      );
    });

    it('should load breakdown factoring', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.LoadBreakdown() });

      expect(effects.loadBreakdownFactoring$).toBeObservable(
        hot('-a', { a: new CloseoutActions.BreakdownLoaded(response) })
      );
    });

    it('should handle load breakdown factoring error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getBreakdown = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.LoadBreakdown() });

      expect(effects.loadBreakdownFactoring$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.FinalPricingLoadError('error') })
      );
    });

    it('should update breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.CreateBreakdownPayloadModel(<any>{}) });

      expect(effects.updateBreakdowns$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateBreakdownPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle update breakdown error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveBreakdown = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.CreateBreakdownPayloadModel(<any>{}) });

      expect(effects.updateBreakdowns$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateBreakdownPayloadModelSaveError('error') })
      );
    });

    it('should update global factor breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.UpdateGlobalFactorsModel(<any>{}) });

      expect(effects.updateGlobalFactorBreakdowns$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateBreakdownPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle update global factor breakdown error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveBreakdown = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateGlobalFactorsModel(<any>{}) });

      expect(effects.updateGlobalFactorBreakdowns$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateBreakdownPayloadModelSaveError('error') })
      );
    });

    it('should update systems breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.UpdateSystemsBreakdownsModel(<any>{}) });

      expect(effects.updateSystemBreakdowns$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateBreakdownPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle update systems error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveBreakdown = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateSystemsBreakdownsModel(<any>{}) });

      expect(effects.updateSystemBreakdowns$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateBreakdownPayloadModelSaveError('error') })
      );
    });

    it('should update drawings breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.UpdateDrawingsBreakdownsModel(<any>{}) });

      expect(effects.updateDrawingBreakdowns$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateBreakdownPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle update drawings breakdown error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveBreakdown = () => throwError('error');
      spyOn<any>(effects, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a-|', { a: new CloseoutActions.UpdateDrawingsBreakdownsModel(<any>{}) });

      expect(effects.updateDrawingBreakdowns$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateBreakdownPayloadModelSaveError('error') })
      );
    });
  });

  describe('loadBreakdownUsingLineItem$', () => {
    it('should emit a loadBreakdownUsingLineItemSuccess action with the estimateId set in the data object retrieved from the service', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      spyOn(closeoutService, 'getBreakdownUsingLineItemData').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', { a: CloseoutActions.loadBreakdownUsingLineItem({ data: <any>{}, estimateId: 'estId' }) });

      expect(subject.loadBreakdownFactoringUsingLineItemData$).toBeObservable(
        hot('--a', {
          a: CloseoutActions.loadBreakdownUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
        })
      );
    });

    it('should emit loadFinalPricingUsingLineItemFailure action on error received from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'getBreakdownUsingLineItemData').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', { a: CloseoutActions.loadBreakdownUsingLineItem });

      expect(subject.loadBreakdownFactoringUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.loadFinalPricingUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('createBreakdownPayloadModelUsingLineItem$', () => {
    it('should emit a createBreakdownPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } });
      spyOn(closeoutService, 'saveBreakdownUsingLineItemData').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);

      actions = hot('-a', {
        a: CloseoutActions.createBreakdownPayloadModelUsingLineItem({
          data: <any>{ selectedBreakdown: <any>{} },
          estimateId: 'estId',
        }),
      });

      expect(subject.createBreakdownsUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createBreakdownPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit a createBreakdownPayloadModelUsingLineItemFailure on error from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'saveBreakdownUsingLineItemData').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');
      actions = hot('-a', {
        a: CloseoutActions.createBreakdownPayloadModelUsingLineItem({
          data: <any>{ selectedBreakdown: <any>{} },
          estimateId: 'estId',
        }),
      });

      expect(subject.createBreakdownsUsingLineItemData$).toBeObservable(
        hot('-a', {
          a: CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error: 'error' }),
        })
      );
    });
  });

  describe('createLaborPayloadModelUsingLineItem$', () => {
    it('should emit createLaborPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      spyOn(closeoutService, 'saveLaborUsingLineItemData').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.createLaborPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.saveLaborUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createLaborPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit createLaborPayloadModelUsingLineItemFailure action on error received from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'saveLaborUsingLineItemData').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.createLaborPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.saveLaborUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createLaborPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('saveEquipmentUsingLineItemData$', () => {
    it('should emit createEquipmentPayloadModelUsingLineItemSuccess and CreateLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      spyOn(serviceStub, 'saveEquipment').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.createEquipmentPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.saveEquipmentUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createEquipmentPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit createEquipmentPayloadModelUsingLineItemFailure action on error received from server', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(serviceStub, 'saveEquipment').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.createEquipmentPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.saveEquipmentUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createEquipmentPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('saveSubPayloadModelUsingLineItem$', () => {
    it('should emit a createSubPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ id: '123', estimateId: 'estId' } }, null);
      spyOn(closeoutService, 'saveSub').and.returnValue(responseStub);

      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.saveSubPayloadModelUsingLineItem({
          data: <any>{ id: '123', estimateId: 'estId' },
        }),
      });

      expect(subject.saveSubUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createSubPayloadModelUsingLineItemSuccess({
            data: <any>{ id: '123', estimateId: 'estId' },
          }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit a createSubPayloadModelUsingLineItemFailure on error from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'saveSub').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');
      actions = hot('-a', {
        a: CloseoutActions.saveSubPayloadModelUsingLineItem({ data: <any>{ id: 1 } }),
      });

      expect(subject.saveSubUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateSubPayloadModelUsingLineItem$', () => {
    [{ id: 2 }, { id: 5 }].forEach((testData) => {
      it('should emit a createSubPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
        const closeoutService = TestBed.inject(CloseoutService);
        const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
        spyOn(closeoutService, 'saveSub').and.returnValue(responseStub);

        const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
        //closeoutFacade.sub$ = of(<any>{ groups: [{ id: 1 }, { id: 2 }, { id: 3 }] });
        //spyOnProperty(closeoutFacade, 'sub$').and.returnValue(of(<any>{ groups: [{ id: 1 }, { id: 2 }, { id: 3 }] }));

        const subject = TestBed.inject(CloseoutEffects);
        actions = hot('-a', {
          a: CloseoutActions.updateSubPayloadModelUsingLineItem({
            data: <any>{ id: testData.id },
            estimateId: 'estId',
          }),
        });

        expect(subject.updateSubUsingLineItemData$).toBeObservable(
          hot('--(ab)', {
            a: CloseoutActions.createSubPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
            b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
          })
        );
      });
    });

    it('should emit a createSubPayloadModelUsingLineItemFailure on error from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'saveSub').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');
      actions = hot('-a', {
        a: CloseoutActions.updateSubPayloadModelUsingLineItem({ data: <any>{ id: 1 }, estimateId: 'estId' }),
      });

      expect(subject.updateSubUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateQuoteUsingLineItemData$', () => {
    it('should emit a createSubPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      spyOn(closeoutService, 'saveSub').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.updateQuoteSubPayloadModelUsingLineItem({
          data: <any>{ id: 11 },
          estimateId: 'estId',
        }),
      });

      expect(subject.updateQuoteUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createSubPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit a createSubPayloadModelUsingLineItemFailure on error from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'saveSub').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');
      actions = hot('-a', {
        a: CloseoutActions.updateQuoteSubPayloadModelUsingLineItem({ data: <any>{ id: 11 }, estimateId: 'estId' }),
      });

      expect(subject.updateQuoteUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('createLaborPayloadModelUsingLineItem$', () => {
    it('should emit createLaborPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      spyOn(closeoutService, 'saveLaborUsingLineItemData').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.createLaborPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.saveLaborUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createLaborPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit createLaborPayloadModelUsingLineItemFailure action on error received from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'saveLaborUsingLineItemData').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.createLaborPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.saveLaborUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createLaborPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('saveEquipmentUsingLineItemData', () => {
    it('should emit createEquipmentPayloadModelUsingLineItemSuccess and createLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      spyOn(serviceStub, 'saveEquipment').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.createEquipmentPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.saveEquipmentUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createEquipmentPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit createEquipmentPayloadModelUsingLineItemFailure action on error received from server', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(serviceStub, 'saveEquipment').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.createEquipmentPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.saveEquipmentUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createEquipmentPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateSubPayloadModelUsingLineItem$', () => {
    [{ id: 2 }, { id: 5 }].forEach((testData) => {
      it('should emit a createSubPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
        const closeoutService = TestBed.inject(CloseoutService);
        const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
        spyOn(closeoutService, 'saveSub').and.returnValue(responseStub);

        const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
        //closeoutFacade.sub$ = of(<any>{ groups: [{ id: 1 }, { id: 2 }, { id: 3 }] });
        //spyOnProperty(closeoutFacade, 'sub$').and.returnValue(of(<any>{ groups: [{ id: 1 }, { id: 2 }, { id: 3 }] }));

        const subject = TestBed.inject(CloseoutEffects);
        actions = hot('-a', {
          a: CloseoutActions.updateSubPayloadModelUsingLineItem({
            data: <any>{ id: testData.id },
            estimateId: 'estId',
          }),
        });

        expect(subject.updateSubUsingLineItemData$).toBeObservable(
          hot('--(ab)', {
            a: CloseoutActions.createSubPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
            b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
          })
        );
      });
    });

    it('should emit a createSubPayloadModelUsingLineItemFailure on error from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'saveSub').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');
      actions = hot('-a', {
        a: CloseoutActions.updateSubPayloadModelUsingLineItem({ data: <any>{ id: 1 }, estimateId: 'estId' }),
      });

      expect(subject.updateSubUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateMaterialFinalPricingUsingLineItemData$', () => {
    it('should emit a updateMaterialPricingModelUsingLineItemSuccess action', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{} }, null);
      spyOn(closeoutService, 'updateMaterialPricingUsingLineItemData').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.updateMaterialPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateMaterialFinalPricingUsingLineItemData$).toBeObservable(
        hot('--a', {
          a: CloseoutActions.updateMaterialPricingModelUsingLineItemSuccess({ data: <any>{} }),
        })
      );
    });

    it('should emit a createFinalPricingPayloadModelUsingLineItemFailure on error from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'updateMaterialPricingUsingLineItemData').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');
      actions = hot('-a', {
        a: CloseoutActions.updateMaterialPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateMaterialFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateLaborFinalPricingUsingLineItemData$', () => {
    it('should emit a updateLaborPricingModelUsingLineItemSuccess action', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{} }, null);
      spyOn(closeoutService, 'updateLaborPricingUsingLineItemData').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.updateLaborPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateLaborFinalPricingUsingLineItemData$).toBeObservable(
        hot('--a', {
          a: CloseoutActions.updateLaborPricingModelUsingLineItemSuccess({ data: <any>{} }),
        })
      );
    });

    it('should emit a createFinalPricingPayloadModelUsingLineItemFailure on error from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'updateLaborPricingUsingLineItemData').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');
      actions = hot('-a', {
        a: CloseoutActions.updateLaborPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateLaborFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateRentalEquipmentFinalPricingUsingLineItemData$', () => {
    it('should emit a updateRentalEquipmentPricingModelUsingLineItemSuccess action', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{} }, null);
      spyOn(closeoutService, 'adjustRentalEquipmentUsingLineItemData').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.updateRentalEquipmentPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateRentalEquipmentFinalPricingUsingLineItemData$).toBeObservable(
        hot('--a', {
          a: CloseoutActions.updateRentalEquipmentPricingModelUsingLineItemSuccess({ data: <any>{} }),
        })
      );
    });

    it('should emit a createFinalPricingPayloadModelUsingLineItemFailure on error from server', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('#', null, 'error');
      spyOn(closeoutService, 'adjustRentalEquipmentUsingLineItemData').and.returnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      const subject = TestBed.inject(CloseoutEffects);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');
      actions = hot('-a', {
        a: CloseoutActions.updateRentalEquipmentPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateRentalEquipmentFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateGlobalFactorBreakdownsUsingLineItemData', () => {
    it('should emit createBreakdownPayloadModelUsingLineItemSuccess and createLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      spyOn(serviceStub, 'saveBreakdownUsingLineItemData').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.updateGlobalFactorsModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.updateGlobalFactorBreakdownsUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createBreakdownPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit createBreakdownPayloadModelUsingLineItemFailure action on error received from server', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(serviceStub, 'saveBreakdownUsingLineItemData').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.updateGlobalFactorsModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.updateGlobalFactorBreakdownsUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateDrawingBreakdownsUsingLineItemData', () => {
    it('should emit createBreakdownPayloadModelUsingLineItemSuccess and createLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      spyOn(serviceStub, 'saveBreakdownUsingLineItemData').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.updateDrawingsBreakdownsModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.updateDrawingBreakdownsUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createBreakdownPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit createBreakdownPayloadModelUsingLineItemFailure action on error received from server', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(serviceStub, 'saveBreakdownUsingLineItemData').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.updateDrawingsBreakdownsModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.updateDrawingBreakdownsUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateWbsBreakdownsUsingLineItemData', () => {
    it('should emit createBreakdownPayloadModelUsingLineItemSuccess and createLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      spyOn(serviceStub, 'saveBreakdownUsingLineItemData').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.updateWbsBreakdownsModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.updateWbsBreakdownsUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createBreakdownPayloadModelUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit createBreakdownPayloadModelUsingLineItemFailure action on error received from server', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(serviceStub, 'saveBreakdownUsingLineItemData').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.updateWbsBreakdownsModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.updateWbsBreakdownsUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('saveGeneralExpenseUsingLineItemData', () => {
    it('should emit createGeneralExpensePayloadModelUsingLineItemSuccess and createLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      spyOn(serviceStub, 'saveGeneralExpense').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.createGeneralExpensePayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.saveGeneralExpenseUsingLineItemData$).toBeObservable(
        hot('--(ab)', {
          a: CloseoutActions.createGeneralExpensePayloadModelUsingLineItemSuccess({
            data: <any>{ estimateId: 'estId' },
          }),
          b: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
        })
      );
    });

    it('should emit createGeneralExpensePayloadModelUsingLineItemFailure action on error received from server', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(serviceStub, 'saveGeneralExpense').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.createGeneralExpensePayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.saveGeneralExpenseUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createGeneralExpensePayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateSubContractorsFinalPricingUsingLineItemData', () => {
    it('should emit updateSubContractorsPricingModelUsingLineItemSuccess with the data object retrieved from the service', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ total: 300 } }, null);
      spyOn(serviceStub, 'adjustSubContractorUsingLineItemData').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('a', {
        a: CloseoutActions.updateSubContractorsPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateSubContractorsFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', {
          a: CloseoutActions.updateSubContractorsPricingModelUsingLineItemSuccess({
            data: <any>{ total: 300 },
          }),
        })
      );
    });

    it('should emit createFinalPricingPayloadModelUsingLineItemFailure action on error received from server', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(serviceStub, 'adjustSubContractorUsingLineItemData').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.updateSubContractorsPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateSubContractorsFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateFinalPricingTotalsUsingLineItemData', () => {
    it('should emit updateTotalsUsingLineItemSuccess with the data object retrieved from the service', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ total: 300 } }, null);
      spyOn(serviceStub, 'updateFinalPricingTotalsUsingLineItemData').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('a', {
        a: CloseoutActions.updateTotalsUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateFinalPricingTotalsUsingLineItemData$).toBeObservable(
        hot('-a', {
          a: CloseoutActions.updateTotalsUsingLineItemSuccess({
            data: <any>{ total: 300 },
          }),
        })
      );
    });

    it('should emit createFinalPricingPayloadModelUsingLineItemFailure action on error received from server', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(serviceStub, 'updateFinalPricingTotalsUsingLineItemData').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.updateTotalsUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateFinalPricingTotalsUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('createLineItemPayload', () => {
    it('should emit loadFinalPricingUsingLineItem', () => {
      const closeoutFacade = TestBed.inject(CloseoutFacade);
      spyOnProperty(closeoutFacade, 'lineItemTotalLabor$').and.returnValue(of(100));
      spyOnProperty(closeoutFacade, 'lineItemTotalPrice$').and.returnValue(of(100));
      spyOnProperty(closeoutFacade, 'lineItemDrawingBreakdowns$').and.returnValue(of([]));
      spyOnProperty(closeoutFacade, 'lineItemWbsBreakdowns$').and.returnValue(of([]));

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', {
        a: CloseoutActions.createLineItemPayload({ estimateId: 'estId' }),
      });

      expect(subject.createLineItemPayload$).toBeObservable(
        hot('-a', {
          a: CloseoutActions.loadFinalPricingUsingLineItem({
            estimateId: 'estId',
            lineItemPayload: {
              drawingBreakdowns: [],
              systemBreakdowns: [],
              totalLabor: 100,
              totalPrice: 100,
              wbsBreakdowns: [],
            },
          }),
        })
      );
    });
  });

  describe('startReviewUsingLineItemData', () => {
    [
      { laborSection: LaborSection.Direct },
      { laborSection: LaborSection.Breakdown },
      { laborSection: LaborSection.Indirect },
    ].forEach((testCase) => {
      it(`should emit startLaborUsingLineItemSuccess with the data object retrieved from the service if ${testCase.laborSection}`, () => {
        const serviceStub = TestBed.inject(CloseoutService);
        const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
        spyOn(serviceStub, 'saveLaborUsingLineItemData').and.returnValue(responseStub);

        const subject = TestBed.inject(CloseoutEffects);
        actions = hot('a', {
          a: CloseoutActions.startLaborUsingLineItem({ data: testCase.laborSection, estimateId: 'estId' }),
        });

        expect(subject.startReviewUsingLineItemData$).toBeObservable(
          hot('-a', {
            a: CloseoutActions.startLaborUsingLineItemSuccess({
              data: testCase.laborSection,
            }),
          })
        );
      });
    });

    it('should emit startLaborUsingLineItemFailure action on error received from server', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(serviceStub, 'saveLaborUsingLineItemData').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.startLaborUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(subject.startReviewUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.startLaborUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateGeneralExpenseFinalPricingUsingLineItemData', () => {
    it('should emit updateGeneralExpensePricingModelUsingLineItemSuccess with the data object retrieved from the service', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{ total: 300 } }, null);
      spyOn(serviceStub, 'adjustGeneralExpenseUsingLineItemData').and.returnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('a', {
        a: CloseoutActions.updateGeneralExpensePricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateGeneralExpenseFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', {
          a: CloseoutActions.updateGeneralExpensePricingModelUsingLineItemSuccess({
            data: <any>{ total: 300 },
          }),
        })
      );
    });

    it('should emit createFinalPricingPayloadModelUsingLineItemFailure action on error received from server', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const responseStub = cold('#', null, 'error');
      spyOn(serviceStub, 'adjustGeneralExpenseUsingLineItemData').and.returnValue(responseStub);
      spyOn<any>(subject, 'apiErrorRaise');
      spyOn<any>(console, 'error');

      actions = hot('-a', {
        a: CloseoutActions.updateGeneralExpensePricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(subject.updateGeneralExpenseFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  it('should log error in apiErrorRaise method for HttpErrorResponse instance', () => {
    const closeoutService = TestBed.inject(CloseoutService);
    const errorResponse = new HttpErrorResponse({
      error: '404 error',
      status: 404,
      statusText: 'Not Found',
    });
    closeoutService.saveLabor = () => throwError(errorResponse);
    spyOn<any>(console, 'error');

    actions = hot('-a-|', { a: new CloseoutActions.StartLabor(LaborSection.Breakdown) });

    expect(effects.startReview$).toBeObservable(
      hot('-a-|', { a: new CloseoutActions.LaborStartedError(errorResponse) })
    );
    expect(effects.errorMessage.error).toBe('"Http failure response for (unknown url): 404 Not Found"');
    expect(effects.errorMessage.customText).toBe('Backend returned error message in action: StartLabor.');
  });

  it('should log error in apiErrorRaise method for NOT HttpErrorResponse instance', () => {
    const closeoutService = TestBed.inject(CloseoutService);
    const errorResponse = new ErrorEvent('ERROR', { error: 400, message: 'error message' });
    closeoutService.saveLabor = () => throwError(errorResponse);
    spyOn<any>(console, 'error');

    actions = hot('-a-|', { a: new CloseoutActions.StartLabor(LaborSection.Breakdown) });

    expect(effects.startReview$).toBeObservable(
      hot('-a-|', { a: new CloseoutActions.LaborStartedError(errorResponse) })
    );
    expect(effects.errorMessage.error).toBe('"error message"');
    expect(effects.errorMessage.customText).toBe('A client-side or network error occurred in action: StartLabor.');
  });
});
