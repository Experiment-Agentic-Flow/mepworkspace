import { TestBed } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';
import { provideMockStore, MockState } from '@ngrx/store/testing';

import { CloseoutEffects } from './closeout.effects';
import { ToastService } from '@hcworkspace/utils-common';
import { CloseoutService } from '../services/closeout.service';
import {
  LaborLoaded, LoadLabor, UpdateRentalEquipmentPricingModel, RentalEquipmentUpdated, UpdateGeneralExpensePricingModel, GeneralExpenseUpdated,
  UpdateSubContractorsPricingModel, SubContractorUpdated, UpdateTotals, FinalPricingTotalsUpdated, UpdateMaterialPricingModel, MaterialPricingUpdated,
  UpdateLaborPricingModel, LaborPricingUpdated, LoadTotalLabor, TotalLaborLoaded, CreateLaborPayloadModel, CreateLaborPayloadModelSaved, LoadFinalPricing,
  StartLabor, LaborStarted, EquipmentLoaded, LoadEquipment, CreateEquipmentPayloadModel, CreateEquipmentPayloadModelSaved, LoadGeneralExpense,
  GeneralExpenseLoaded, CreateGeneralExpensePayloadModelSaved, CreateGeneralExpensePayloadModel, LoadSub, SubLoaded, CreateSubPayloadModel,
  CreateSubPayloadModelSaved, FinalPricingLoaded, CreateFinalPricingPayloadModelSaved, CreateFinalPricingPayloadModel, LoadBreakdown, BreakdownLoaded,
  CreateBreakdownPayloadModel, CreateBreakdownPayloadModelSaved, UpdateGlobalFactorsModel, UpdateSystemsBreakdownsModel, UpdateDrawingsBreakdownsModel,
  CloseoutDataInitialized, UpdateSubPayloadModel, UpdateQuoteSubPayloadModel, CloseoutDataInitializedError, LaborLoadError, CreateFinalPricingPayloadModelSaveError
} from './closeout.actions';
import { FinalPricingPayloadModel, RentalEquipmentPricingModel, FinalPricingAdjustmentResponse, FinalPricingTOMmodel, MaterialPricingModel, LaborPricingModel,
  AllLaborPayloadModel } from '../models';
import { LaborSection } from './closeout.reducer';
import { EstimateCreated } from 'libs/persist/src/lib/+state/estimates/estimates/estimates.actions';

describe('CloseoutEffects', () => {
  let actions: Observable<any>;
  let effects: CloseoutEffects;
  let closeoutServiceStub: CloseoutService;

  closeoutServiceStub = <any>{
    initCloseData() {
      return of();
    },
    getAllLaborTotals() {
      return of();
    },
    getLabor() { },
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
    saveFinalPricing() {
      return of();
    },
    getBreakdown() {
      return of();
    },
    saveBreakdown() {
      return of();
    }
  };

  beforeEach(() => {
    const fp: FinalPricingPayloadModel = <any>{
      id: 'id-1',
      estimateId: 'est-1'
    }

    const initialState = {
      closeout: {
        labor: null,
        equipment: null,
        generalExpense: null,
        sub: {
          groups: [
            {
              subContractors: [
                { id: 'sub-1' }
              ]
            }
          ]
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
        subcontractorAdjusted: false
      },
      estimates: { selectedId: 'est-1' }
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CloseoutEffects,
        DataPersistence,
        { provide: ToastService, useFactory: () => { } },
        { provide: CloseoutService, useValue: closeoutServiceStub },
        provideMockStore({ initialState }),
        provideMockActions(() => actions)],
    });

    effects = TestBed.get(CloseoutEffects);
  });

  describe('Load Closeout', () => {
    it('should initialize closeout', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'initCloseData').and.returnValue(of(response));

      actions = hot('-a-|', { a: new EstimateCreated(<any>{}) });
      expect(effects.initializeCloseoutData).toBeObservable(hot('-a-|', { a: new CloseoutDataInitialized() }));
    });

    it('should handle initialize closeout error', () => {
      const closeoutService = TestBed.get(CloseoutService);
      closeoutService.initCloseData = () => throwError('error');

      actions = hot('-a-|', { a: new EstimateCreated(<any>{}) });

      expect(effects.initializeCloseoutData).toBeObservable(hot('-a-|', { a: new CloseoutDataInitializedError('error') }));
    });

    it('should load labour', () => {
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getLabor').and.returnValue(of({ id: 'mock' }));

      actions = hot('-a-|', { a: new LoadLabor() });

      expect(effects.loadLabor$).toBeObservable(hot('-a-|', { a: new LaborLoaded(<any>{ id: 'mock' }) }));
    });

    it('should handle load labour error', () => {
      const closeoutService = TestBed.get(CloseoutService);
      closeoutService.getLabor = () => throwError('error');

      actions = hot('-a-|', { a: new LoadLabor() });

      expect(effects.loadLabor$).toBeObservable(hot('-a-|', { a: new LaborLoadError('error') }));
    });
  });

  describe('adjustments$', () => {
    it('should update rental equipment', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'adjustRentalEquipment').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateRentalEquipmentPricingModel(data) });

      expect(effects.updateRentalEquipmentFinalPricing$).toBeObservable(hot('-a-|', { a: new RentalEquipmentUpdated(response) }));
    });

    it('should handle update rental equipment error', () => {
      const closeoutService = TestBed.get(CloseoutService);
      closeoutService.adjustRentalEquipment = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateRentalEquipmentPricingModel(<any>{}) });

      expect(effects.updateRentalEquipmentFinalPricing$).toBeObservable(hot('-a-|', { a: new CreateFinalPricingPayloadModelSaveError('error') }));
    });

    it('should update general expense', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'adjustGeneralExpense').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateGeneralExpensePricingModel(data) });

      expect(effects.updateGeneralExpenseFinalPricing$).toBeObservable(hot('-a-|', { a: new GeneralExpenseUpdated(response) }));
    });

    it('should handle update general expense error', () => {
      const closeoutService = TestBed.get(CloseoutService);
      closeoutService.adjustGeneralExpense = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateGeneralExpensePricingModel(<any>{}) });

      expect(effects.updateGeneralExpenseFinalPricing$).toBeObservable(hot('-a-|', { a: new CreateFinalPricingPayloadModelSaveError('error') }));
    });

    it('should update subcontractor', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'adjustSubContractor').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateSubContractorsPricingModel(data) });

      expect(effects.updateSubContractorsFinalPricing$).toBeObservable(hot('-a-|', { a: new SubContractorUpdated(response) }));
    });

    it('should handle update subcontractor error', () => {
      const closeoutService = TestBed.get(CloseoutService);
      closeoutService.adjustSubContractor = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateSubContractorsPricingModel(<any>{}) });

      expect(effects.updateSubContractorsFinalPricing$).toBeObservable(hot('-a-|', { a: new CreateFinalPricingPayloadModelSaveError('error') }));
    });

    it('should update project totals', () => {
      const data: FinalPricingPayloadModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };

      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'updateFinalPricingTotals').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateTotals(data) });

      expect(effects.updateFinalPricingTotals$).toBeObservable(hot('-a-|', { a: new FinalPricingTotalsUpdated(response) }));
    });

    it('should update material final pricing', () => {
      const data: MaterialPricingModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'updateMaterialPricing').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateMaterialPricingModel(data) });

      expect(effects.updateMaterialFinalPricing$).toBeObservable(hot('-a-|', { a: new MaterialPricingUpdated(response) }));
    });

    it('should update labor final pricing', () => {
      const data: LaborPricingModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'updateLaborPricing').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateLaborPricingModel(data) });

      expect(effects.updateLaborFinalPricing$).toBeObservable(hot('-a-|', { a: new LaborPricingUpdated(response) }));
    });

    it('should load total labor', () => {
      const response: AllLaborPayloadModel = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getTotalLabor').and.returnValue(of(response));

      actions = hot('-a-|', { a: new LoadTotalLabor() });
      expect(effects.loadTotalLabor$).toBeObservable(hot('-a-|', { a: new TotalLaborLoaded(response) }));
    });

    it('should save labor', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateLaborPayloadModel(<any>{}) });

      expect(effects.saveLabor$).toBeObservable(hot('-(ab)', { a: new CreateLaborPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should start Direct labor review', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new StartLabor(LaborSection.Direct) });

      expect(effects.startReview$).toBeObservable(hot('-a', { a: new LaborStarted(LaborSection.Direct) }));
    });

    it('should start Breakdown labor review', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new StartLabor(LaborSection.Breakdown) });

      expect(effects.startReview$).toBeObservable(hot('-a', { a: new LaborStarted(LaborSection.Breakdown) }));
    });

    it('should start Indirect labor review', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new StartLabor(LaborSection.Indirect) });

      expect(effects.startReview$).toBeObservable(hot('-a', { a: new LaborStarted(LaborSection.Indirect) }));
    });

    it('should load equipment', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getEquipment').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadEquipment() });

      expect(effects.loadEquipment$).toBeObservable(hot('-a', { a: new EquipmentLoaded(response) }));
    });

    it('should save equipment', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveEquipment').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateEquipmentPayloadModel(<any>{}) });

      expect(effects.saveEquipment$).toBeObservable(hot('-(ab)', { a: new CreateEquipmentPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should load general expenses', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getGeneralExpense').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadGeneralExpense() });

      expect(effects.loadGeneralExpenses$).toBeObservable(hot('-a', { a: new GeneralExpenseLoaded(response) }));
    });

    it('should save general expenses', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveGeneralExpense').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateGeneralExpensePayloadModel(<any>{}) });

      expect(effects.saveGeneralExpense$).toBeObservable(hot('-(ab)', { a: new CreateGeneralExpensePayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should load subcontractors', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getSub').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadSub() });

      expect(effects.loadSub$).toBeObservable(hot('-a', { a: new SubLoaded(response) }));
    });

    it('should save subcontractors', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveSub').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateSubPayloadModel(<any>{}) });

      expect(effects.saveSub$).toBeObservable(hot('-(ab)', { a: new CreateSubPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should update subcontractors', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveSub').and.returnValue(of(response));

      actions = hot('-a', { a: new UpdateSubPayloadModel(<any>{}) });

      expect(effects.updateSub$).toBeObservable(hot('-(ab)', { a: new CreateSubPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should update subcontractor quote', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveSub').and.returnValue(of(response));

      actions = hot('-a', { a: new UpdateQuoteSubPayloadModel(<any>{ id: 'sub-1' }) });

      expect(effects.updateQuote$).toBeObservable(hot('-(ab)', { a: new CreateSubPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should load final pricing', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getFinalPricing').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadFinalPricing() });

      expect(effects.loadFinalPricing$).toBeObservable(hot('-a', { a: new FinalPricingLoaded(response) }));
    });

    it('should update final pricing', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveFinalPricing').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateFinalPricingPayloadModel(<any>{}) });

      expect(effects.updateFinalPricing$).toBeObservable(hot('-(a)', { a: new CreateFinalPricingPayloadModelSaved(<any>{}) }));
    });

    it('should load breakdown factoring', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadBreakdown() });

      expect(effects.loadBreakdownFactoring$).toBeObservable(hot('-a', { a: new BreakdownLoaded(response) }));
    });

    it('should update breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateBreakdownPayloadModel(<any>{}) });

      expect(effects.updateBreakdowns$).toBeObservable(hot('-(ab)', { a: new CreateBreakdownPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should update global factor breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new UpdateGlobalFactorsModel(<any>{}) });

      expect(effects.updateGlobalFactorBreakdowns$).toBeObservable(hot('-(ab)', { a: new CreateBreakdownPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should update systems breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new UpdateSystemsBreakdownsModel(<any>{}) });

      expect(effects.updateSystemBreakdowns$).toBeObservable(hot('-(ab)', { a: new CreateBreakdownPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should update drawings breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new UpdateDrawingsBreakdownsModel(<any>{}) });

      expect(effects.updateDrawingBreakdowns$).toBeObservable(hot('-(ab)', { a: new CreateBreakdownPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });
  })
});
