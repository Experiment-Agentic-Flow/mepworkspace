import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { CloseoutEffects } from './closeout.effects';
import { ToastService } from '@hcworkspace/utils-common';
import { CloseoutService } from './services/closeout.service';
import { LaborLoaded, LoadLabor, UpdateRentalEquipmentPricingModel, RentalEquipmentUpdated, UpdateGeneralExpensePricingModel, GeneralExpenseUpdated, UpdateSubContractorsPricingModel, SubContractorUpdated } from './closeout.actions';
import { RentalEquipmentPricingModel, FinalPricingAdjustmentResponse, FinalPricingPayloadModel } from '@hcworkspace/data-models/estimate-models';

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

  })
});
