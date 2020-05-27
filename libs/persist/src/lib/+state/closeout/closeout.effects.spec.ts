import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { CloseoutEffects } from './closeout.effects';
import { ToastService } from '@hcworkspace/utils-common';
import { CloseoutService } from './services/closeout.service';
import { LaborLoaded, LoadLabor, UpdateRentalEquipmentPricingModel, RentalEquipmentUpdated, UpdateGeneralExpensePricingModel, GeneralExpenseUpdated, UpdateSubContractorsPricingModel, SubContractorUpdated, UpdateTotals, FinalPricingTotalsUpdated, UpdateMaterialPricingModel, MaterialPricingUpdated, UpdateLaborPricingModel, LaborPricingUpdated, LoadTotalLabor, TotalLaborLoaded, CloseoutDataInitialized, CloseoutDataInitializedError, LaborLoadError, CreateFinalPricingPayloadModelSaveError } from './closeout.actions';
import { RentalEquipmentPricingModel, FinalPricingAdjustmentResponse, FinalPricingPayloadModel, FinalPricingTOMmodel, MaterialPricingModel, LaborPricingModel, AllLaborPayloadModel, Estimate } from '@hcworkspace/data-models/estimate-models';

describe('CloseoutEffects', () => {
  let actions: Observable<any>;
  let effects: CloseoutEffects;
  let closeoutServiceStub: CloseoutService;



  closeoutServiceStub = <any>{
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
    }
  };


  beforeEach(() => {

    const fp : FinalPricingPayloadModel = <any> {
      estimateId: "abc"
    }

    const initialState  = {
      closeout: {
        labor: null,
        equipment: null,
        generalExpense: null,
        sub: null,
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
      }
    };


    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CloseoutEffects,
        DataPersistence,
        { provide: ToastService, useFactory: () => {}},
        { provide: CloseoutService, useValue: closeoutServiceStub },
        provideMockStore({ initialState }),
        provideMockActions(() => actions)],

    });

    effects = TestBed.get(CloseoutEffects);
  });

  describe('loadCloseout$', () => {
    it('should work', () => {
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getLabor').and.returnValue(of({ id: 'mock' }));

      actions = hot('-a-|', { a: new LoadLabor() });
      expect(effects.loadLabor$).toBeObservable(hot('-a-|', { a: new LaborLoaded(<any>{id: 'mock'}) }));
    });
  });

  describe('adjustments$', () => {

    it('should update rental equipment', () => {

      const data : RentalEquipmentPricingModel = <any> {};
      const response: FinalPricingAdjustmentResponse = {adjustment: 1, subtotal: 1, total: 10, projectTotal: 100};

      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'adjustRentalEquipment').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateRentalEquipmentPricingModel(data) });

      expect(effects.updateRentalEquipmentFinalPricing$).toBeObservable( hot('-a-|', { a: new RentalEquipmentUpdated(response) }) );
    });

    it('should update general expense', () => {

      const data : RentalEquipmentPricingModel = <any> {};
      const response: FinalPricingAdjustmentResponse = {adjustment: 1, subtotal: 1, total: 10, projectTotal: 100};

      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'adjustGeneralExpense').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateGeneralExpensePricingModel(data) });

      expect(effects.updateGeneralExpenseFinalPricing$).toBeObservable( hot('-a-|', { a: new GeneralExpenseUpdated(response) }) );
    });

    it('should update subcontractor', () => {

      const data : RentalEquipmentPricingModel = <any> {};
      const response: FinalPricingAdjustmentResponse = {adjustment: 1, subtotal: 1, total: 10, projectTotal: 100};

      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'adjustSubContractor').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateSubContractorsPricingModel(data) });

      expect(effects.updateSubContractorsFinalPricing$).toBeObservable( hot('-a-|', { a: new SubContractorUpdated(response) }) );
    });

    it('should update project totals', () => {

      const data: FinalPricingPayloadModel = <any> {};
      const response : FinalPricingTOMmodel = {tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1};

      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'updateFinalPricingTotals').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateTotals(data) });

      expect(effects.updateFinalPricingTotals$).toBeObservable( hot('-a-|', { a: new FinalPricingTotalsUpdated(response) }) );
    });

    it('should update material final pricing', () => {

      const data: MaterialPricingModel = <any> {};
      const response : FinalPricingTOMmodel = {tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'updateMaterialPricing').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateMaterialPricingModel(data) });

      expect(effects.updateMaterialFinalPricing$).toBeObservable( hot('-a-|', { a: new MaterialPricingUpdated(response) }) );
    });

    it('should emit an error action when there has been error on update material final pricing', () => {
      const data: MaterialPricingModel = <any> {};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'updateMaterialPricing').and.returnValue(cold('#', {}, 'error!'));

      actions = hot('a', { a: new UpdateMaterialPricingModel(data) });

      expect(effects.updateMaterialFinalPricing$).toBeObservable(hot('a', { a: new CreateFinalPricingPayloadModelSaveError('error!') }));
    });

    it('should update labor final pricing', () => {

      const data: LaborPricingModel = <any> {};
      const response : FinalPricingTOMmodel = {tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'updateLaborPricing').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateLaborPricingModel(data) });

      expect(effects.updateLaborFinalPricing$).toBeObservable( hot('-a-|', { a: new LaborPricingUpdated(response) }) );
    });

    it('should emit an error action when there has been error on update labor final pricing', () => {
      const data: LaborPricingModel = <any> {};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'updateLaborPricing').and.returnValue(cold('#', {}, 'error!'));

      actions = hot('a', { a: new UpdateLaborPricingModel(data) });

      expect(effects.updateLaborFinalPricing$).toBeObservable(hot('a', { a: new CreateFinalPricingPayloadModelSaveError('error!') }));
    });

    it('should load total labor', () => {

      const response : AllLaborPayloadModel = <any> {};
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getTotalLabor').and.returnValue(of(response));

      actions = hot('-a-|', { a: new LoadTotalLabor() });
      expect(effects.loadTotalLabor$).toBeObservable( hot('-a-|', { a: new TotalLaborLoaded(response) }) );
    })

    it('should emit an error action when there has been error on get total labor', () => {
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getTotalLabor').and.returnValue(cold('#', {}, 'error!'));

      actions = hot('a', { a: new LoadTotalLabor() });

      expect(effects.loadTotalLabor$).toBeObservable(hot('a', { a: new LaborLoadError('error!') }));
    });

  })
});
