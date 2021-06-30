import { TestBed } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { CloseoutEffects } from './closeout.effects';
import { CloseoutService } from '../services/closeout.service';
import {
  LaborLoaded, LoadLabor, UpdateRentalEquipmentPricingModel, RentalEquipmentUpdated, UpdateGeneralExpensePricingModel, GeneralExpenseUpdated,
  UpdateSubContractorsPricingModel, SubContractorUpdated, UpdateTotals, FinalPricingTotalsUpdated, UpdateMaterialPricingModel, MaterialPricingUpdated,
  UpdateLaborPricingModel, LaborPricingUpdated, LoadTotalLabor, TotalLaborLoaded, CreateLaborPayloadModel, CreateLaborPayloadModelSaved, LoadFinalPricing,
  StartLabor, LaborStarted, EquipmentLoaded, LoadEquipment, CreateEquipmentPayloadModel, CreateEquipmentPayloadModelSaved, LoadGeneralExpense,
  GeneralExpenseLoaded, CreateGeneralExpensePayloadModelSaved, CreateGeneralExpensePayloadModel, LoadSub, SubLoaded, CreateSubPayloadModel,
  CreateSubPayloadModelSaved, FinalPricingLoaded, CreateFinalPricingPayloadModelSaved, CreateFinalPricingPayloadModel, LoadBreakdown, BreakdownLoaded,
  CreateBreakdownPayloadModel, CreateBreakdownPayloadModelSaved, UpdateGlobalFactorsModel, UpdateSystemsBreakdownsModel, UpdateDrawingsBreakdownsModel,
  UpdateSubPayloadModel, UpdateQuoteSubPayloadModel, LaborLoadError,
  CreateFinalPricingPayloadModelSaveError, CreateEquipmentPayloadModelSaveError, LaborStartedError, EquipmentLoadError, GeneralExpenseLoadError,
  CreateGeneralExpensePayloadModelSaveError, CreateSubPayloadModelSaveError, SubLoadError, FinalPricingLoadError, CreateBreakdownPayloadModelSaveError, UpdateWbsBreakdownsModel, LoadTotalLaborUsingLineItemData, LoadTotalLaborFromLineItem, LoadTotalLaborFromLineItemSuccess, LoadLineItemError, LoadTotalPriceFromLineItem, LoadTotalPriceFromLineItemSuccess, LoadLaborDetailFromLineItem, LoadLaborDetailFromLineItemSuccess, LoadFinalPricingUsingLineItemData
} from './closeout.actions';
import {
  FinalPricingPayloadModel, RentalEquipmentPricingModel, FinalPricingAdjustmentResponse, FinalPricingTOMmodel, MaterialPricingModel, LaborPricingModel,
  AllLaborPayloadModel,
  BreakdownsPayload
} from '../models';
import { LaborSection } from './closeout.reducer';
import { CloseoutFacade } from './closeout.facade';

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
    }
  };

  const closeoutFacadeStub = <any>{
    get closeoutState$() {
      return of(<any>{});
    },
    raiseApiError() {}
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
        { provide: CloseoutService, useValue: closeoutServiceStub },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        provideMockStore({ initialState }),
        provideMockActions(() => actions)],
    });

    effects = TestBed.inject(CloseoutEffects);
  });

  describe('Load Closeout', () => {
    it('should load labour', () => {
      const closeoutService = TestBed.inject(CloseoutService) as jasmine.SpyObj<CloseoutService>;
      spyOn(closeoutService, 'getLabor').and.returnValue(of({ id: 'mock' }));

      actions = hot('-a-|', { a: new LoadLabor() });

      expect(effects.loadLabor$).toBeObservable(hot('-a-|', { a: new LaborLoaded(<any>{ id: 'mock' }) }));
    });

    it('should handle load labour error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getLabor = () => throwError('error');

      actions = hot('-a-|', { a: new LoadLabor() });

      expect(effects.loadLabor$).toBeObservable(hot('-a-|', { a: new LaborLoadError('error') }));
    });
  });

  describe('loadTotalLaborFromLineItem$', () => {
    it('should call getTotalLaborFromLineItem() method and dispatch loadTotalLaborFromLineItemSuccess() action when service result is valid', () => {
      const closeoutService = TestBed.inject(CloseoutService) as jasmine.SpyObj<CloseoutService>;
      const serviceSpy = spyOn(closeoutService, 'getTotalLaborFromLineItem').and.returnValue(of(0));

      actions = hot('-a-|', { a: new LoadTotalLaborFromLineItem("test") });

      expect(effects.loadTotalLaborFromLineItem$).toBeObservable(hot('-a-|', { a: new LoadTotalLaborFromLineItemSuccess(0) }));
      expect(serviceSpy).toHaveBeenCalledWith('test');
    });

    it('should dispatch loadLineItemError action when there is an error thrown by closeoutService.loadTotalLaborFromLineItem()', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getTotalLaborFromLineItem = () => throwError('error');

      actions = hot('-a-|', { a: new LoadTotalLaborFromLineItem("test") });

      expect(effects.loadTotalLaborFromLineItem$).toBeObservable(hot('-a-|', { a: new LoadLineItemError('error') }));
    });
  });

  describe('loadTotalPriceFromLineItem$', () => {
    it('should call getTotalPriceFromLineItem() method and dispatch loadTotalPriceFromLineItemSuccess() action when service result is valid', () => {
      const closeoutService = TestBed.inject(CloseoutService) as jasmine.SpyObj<CloseoutService>;
      const serviceSpy = spyOn(closeoutService, 'getTotalPriceFromLineItem').and.returnValue(of(0));

      actions = hot('-a-|', { a: new LoadTotalPriceFromLineItem("test") });

      expect(effects.loadTotalPriceFromLineItem$).toBeObservable(hot('-a-|', { a: new LoadTotalPriceFromLineItemSuccess(0) }));
      expect(serviceSpy).toHaveBeenCalledWith('test');
    });

    it('should dispatch loadLineItemError action when there is an error thrown by closeoutService.getTotalPriceFromLineItem()', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getTotalPriceFromLineItem = () => throwError('error');

      actions = hot('-a-|', { a: new LoadTotalPriceFromLineItem("test") });

      expect(effects.loadTotalPriceFromLineItem$).toBeObservable(hot('-a-|', { a: new LoadLineItemError('error') }));
    });
  });

  describe('loadLaborDetailFromLineItem$', () => {
    it('should call getLaborDetailFromLineItem() method and dispatch loadLaborDetailFromLineItemSuccess() action when service result is valid', () => {
      const closeoutService = TestBed.inject(CloseoutService) as jasmine.SpyObj<CloseoutService>;
      const serviceSpy = spyOn(closeoutService, 'getLaborDetailFromLineItem').and.returnValue(of({item1: [], item2: []}));

      actions = hot('-a-|', { a: new LoadLaborDetailFromLineItem("test") });

      expect(effects.loadLaborDetailFromLineItem$).toBeObservable(hot('-a-|', { a: new LoadLaborDetailFromLineItemSuccess({drawingBreakdowns: [], wbsBreakdowns: []}) }));
      expect(serviceSpy).toHaveBeenCalledWith('test');
    });

    it('should dispatch loadLineItemError action when there is an error thrown by closeoutService.getLaborDetailFromEstimateLineItem()', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getLaborDetailFromLineItem = () => throwError('error');

      actions = hot('-a-|', { a: new LoadLaborDetailFromLineItem("test") });

      expect(effects.loadLaborDetailFromLineItem$).toBeObservable(hot('-a-|', { a: new LoadLineItemError('error') }));
    });
  });

  describe('adjustments$', () => {
    it('should update rental equipment', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'adjustRentalEquipment').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateRentalEquipmentPricingModel(data) });

      expect(effects.updateRentalEquipmentFinalPricing$).toBeObservable(hot('-a-|', { a: new RentalEquipmentUpdated(response) }));
    });

    it('should handle update rental equipment error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.adjustRentalEquipment = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateRentalEquipmentPricingModel(<any>{}) });

      expect(effects.updateRentalEquipmentFinalPricing$).toBeObservable(hot('-a-|', { a: new CreateFinalPricingPayloadModelSaveError('error') }));
    });

    it('should update general expense', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'adjustGeneralExpense').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateGeneralExpensePricingModel(data) });

      expect(effects.updateGeneralExpenseFinalPricing$).toBeObservable(hot('-a-|', { a: new GeneralExpenseUpdated(response) }));
    });

    it('should handle update general expense error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.adjustGeneralExpense = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateGeneralExpensePricingModel(<any>{}) });

      expect(effects.updateGeneralExpenseFinalPricing$).toBeObservable(hot('-a-|', { a: new CreateFinalPricingPayloadModelSaveError('error') }));
    });

    it('should update subcontractor', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'adjustSubContractor').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateSubContractorsPricingModel(data) });

      expect(effects.updateSubContractorsFinalPricing$).toBeObservable(hot('-a-|', { a: new SubContractorUpdated(response) }));
    });

    it('should handle update subcontractor error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.adjustSubContractor = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateSubContractorsPricingModel(<any>{}) });

      expect(effects.updateSubContractorsFinalPricing$).toBeObservable(hot('-a-|', { a: new CreateFinalPricingPayloadModelSaveError('error') }));
    });

    it('should update project totals', () => {
      const data: FinalPricingPayloadModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };

      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'updateFinalPricingTotals').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateTotals(data) });

      expect(effects.updateFinalPricingTotals$).toBeObservable(hot('-a-|', { a: new FinalPricingTotalsUpdated(response) }));
    });

    it('should handle update projected totals error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.updateFinalPricingTotals = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateTotals(<any>{}) });

      expect(effects.updateFinalPricingTotals$).toBeObservable(hot('-a-|', { a: new CreateFinalPricingPayloadModelSaveError('error') }));
    });

    it('should update material final pricing', () => {
      const data: MaterialPricingModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'updateMaterialPricing').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateMaterialPricingModel(data) });

      expect(effects.updateMaterialFinalPricing$).toBeObservable(hot('-a-|', { a: new MaterialPricingUpdated(response) }));
    });

    it('should handle update material final pricing error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.updateMaterialPricing = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateMaterialPricingModel(<any>{}) });

      expect(effects.updateMaterialFinalPricing$).toBeObservable(hot('-a-|', { a: new CreateFinalPricingPayloadModelSaveError('error') }));
    });

    it('should update labor final pricing', () => {
      const data: LaborPricingModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'updateLaborPricing').and.returnValue(of(response));

      actions = hot('-a-|', { a: new UpdateLaborPricingModel(data) });

      expect(effects.updateLaborFinalPricing$).toBeObservable(hot('-a-|', { a: new LaborPricingUpdated(response) }));
    });

    it('should handle update labor final pricing error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.updateLaborPricing = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateLaborPricingModel(<any>{}) });

      expect(effects.updateLaborFinalPricing$).toBeObservable(hot('-a-|', { a: new CreateFinalPricingPayloadModelSaveError('error') }));
    });

    it('should load total labor', () => {
      const response: AllLaborPayloadModel = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getTotalLabor').and.returnValue(of(response));

      actions = hot('-a-|', { a: new LoadTotalLabor() });
      expect(effects.loadTotalLabor$).toBeObservable(hot('-a-|', { a: new TotalLaborLoaded(response) }));
    });

    it('should handle load total labor error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getTotalLabor = () => throwError('error');

      actions = hot('-a-|', { a: new LoadTotalLabor() });

      expect(effects.loadTotalLabor$).toBeObservable(hot('-a-|', { a: new LaborLoadError('error') }));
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
        totalPrice: 0
      }

      actions = hot('-a-|', { a: new LoadTotalLaborUsingLineItemData(payload) });
      expect(effects.loadTotalLaborUsingLineItemData$).toBeObservable(hot('-a-|', { a: new TotalLaborLoaded(response) }));
    });

    it('should handle load total labor using estimate line item error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getTotalLaborUsingLineItemData = () => throwError('error');

      const payload: BreakdownsPayload = {
        wbsBreakdowns: [],
        drawingBreakdowns: [],
        systemBreakdowns: [],
        totalLabor: 0,
        totalPrice: 0
      }

      actions = hot('-a-|', { a: new LoadTotalLaborUsingLineItemData(payload) });

      expect(effects.loadTotalLaborUsingLineItemData$).toBeObservable(hot('-a-|', { a: new LaborLoadError('error') }));
    });

    it('should save labor', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateLaborPayloadModel(<any>{}) });

      expect(effects.saveLabor$).toBeObservable(hot('-(ab)', { a: new CreateLaborPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should handle save labor error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveLabor = () => throwError('error');

      actions = hot('-a-|', { a: new CreateLaborPayloadModel(<any>{}) });

      expect(effects.saveLabor$).toBeObservable(hot('-a-|', { a: new CreateEquipmentPayloadModelSaveError('error') }));
    });

    it('should start Direct labor review', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new StartLabor(LaborSection.Direct) });

      expect(effects.startReview$).toBeObservable(hot('-a', { a: new LaborStarted(LaborSection.Direct) }));
    });

    it('should handle start Direct labor review error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveLabor = () => throwError('error');

      actions = hot('-a-|', { a: new StartLabor(LaborSection.Direct) });

      expect(effects.startReview$).toBeObservable(hot('-a-|', { a: new LaborStartedError('error') }));
    });

    it('should start Breakdown labor review', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new StartLabor(LaborSection.Breakdown) });

      expect(effects.startReview$).toBeObservable(hot('-a', { a: new LaborStarted(LaborSection.Breakdown) }));
    });

    it('should handle start Breakdown labor review error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveLabor = () => throwError('error');

      actions = hot('-a-|', { a: new StartLabor(LaborSection.Breakdown) });

      expect(effects.startReview$).toBeObservable(hot('-a-|', { a: new LaborStartedError('error') }));
    });

    it('should start Indirect labor review', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveLabor').and.returnValue(of(response));

      actions = hot('-a', { a: new StartLabor(LaborSection.Indirect) });

      expect(effects.startReview$).toBeObservable(hot('-a', { a: new LaborStarted(LaborSection.Indirect) }));
    });

    it('should handle start Indirect labor review error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveLabor = () => throwError('error');

      actions = hot('-a-|', { a: new StartLabor(LaborSection.Indirect) });

      expect(effects.startReview$).toBeObservable(hot('-a-|', { a: new LaborStartedError('error') }));
    });

    it('should load equipment', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getEquipment').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadEquipment() });

      expect(effects.loadEquipment$).toBeObservable(hot('-a', { a: new EquipmentLoaded(response) }));
    });

    it('should handle load equipment error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getEquipment = () => throwError('error');

      actions = hot('-a-|', { a: new LoadEquipment() });

      expect(effects.loadEquipment$).toBeObservable(hot('-a-|', { a: new EquipmentLoadError('error') }));
    });

    it('should save equipment', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveEquipment').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateEquipmentPayloadModel(<any>{}) });

      expect(effects.saveEquipment$).toBeObservable(hot('-(ab)', { a: new CreateEquipmentPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should handle save equipment error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveEquipment = () => throwError('error');

      actions = hot('-a-|', { a: new CreateEquipmentPayloadModel(<any>{}) });

      expect(effects.saveEquipment$).toBeObservable(hot('-a-|', { a: new CreateEquipmentPayloadModelSaveError('error') }));
    });

    it('should load general expense', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getGeneralExpense').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadGeneralExpense() });

      expect(effects.loadGeneralExpenses$).toBeObservable(hot('-a', { a: new GeneralExpenseLoaded(response) }));
    });

    it('should handle load general expense error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getGeneralExpense = () => throwError('error');

      actions = hot('-a-|', { a: new LoadGeneralExpense() });

      expect(effects.loadGeneralExpenses$).toBeObservable(hot('-a-|', { a: new GeneralExpenseLoadError('error') }));
    });

    it('should save general expense', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveGeneralExpense').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateGeneralExpensePayloadModel(<any>{}) });

      expect(effects.saveGeneralExpense$).toBeObservable(hot('-(ab)', { a: new CreateGeneralExpensePayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should handle save general expense error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveGeneralExpense = () => throwError('error');

      actions = hot('-a-|', { a: new CreateGeneralExpensePayloadModel(<any>{}) });

      expect(effects.saveGeneralExpense$).toBeObservable(hot('-a-|', { a: new CreateGeneralExpensePayloadModelSaveError('error') }));
    });

    it('should load subcontractors', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getSub').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadSub() });

      expect(effects.loadSub$).toBeObservable(hot('-a', { a: new SubLoaded(response) }));
    });

    it('should handle load subcontractors error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getSub = () => throwError('error');

      actions = hot('-a-|', { a: new LoadSub() });

      expect(effects.loadSub$).toBeObservable(hot('-a-|', { a: new SubLoadError('error') }));
    });

    it('should save subcontractors', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveSub').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateSubPayloadModel(<any>{}) });

      expect(effects.saveSub$).toBeObservable(hot('-(ab)', { a: new CreateSubPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should handle save subcontractors error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveSub = () => throwError('error');

      actions = hot('-a-|', { a: new CreateSubPayloadModel(<any>{}) });

      expect(effects.saveSub$).toBeObservable(hot('-a-|', { a: new CreateSubPayloadModelSaveError('error') }));
    });

    it('should update subcontractors', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveSub').and.returnValue(of(response));

      actions = hot('-a', { a: new UpdateSubPayloadModel(<any>{}) });

      expect(effects.updateSub$).toBeObservable(hot('-(ab)', { a: new CreateSubPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should handle update subcontractors error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveSub = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateSubPayloadModel(<any>{}) });

      expect(effects.updateSub$).toBeObservable(hot('-a-|', { a: new CreateSubPayloadModelSaveError('error') }));
    });

    it('should update subcontractor quote', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveSub').and.returnValue(of(response));

      actions = hot('-a', { a: new UpdateQuoteSubPayloadModel(<any>{ id: 'sub-1' }) });

      expect(effects.updateQuote$).toBeObservable(hot('-(ab)', { a: new CreateSubPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should handle update subcontractor quote error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveSub = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateQuoteSubPayloadModel(<any>{}) });

      expect(effects.updateQuote$).toBeObservable(hot('-a-|', { a: new CreateSubPayloadModelSaveError('error') }));
    });

    it('should load final pricing', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getFinalPricing').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadFinalPricing() });

      expect(effects.loadFinalPricing$).toBeObservable(hot('-a', { a: new FinalPricingLoaded(response) }));
    });

    it('should handle load final pricing error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getFinalPricing = () => throwError('error');

      actions = hot('-a-|', { a: new LoadFinalPricing() });

      expect(effects.loadFinalPricing$).toBeObservable(hot('-a-|', { a: new FinalPricingLoadError('error') }));
    });

    it('should load final pricin using line item data', () => {
      const selectedEstimateId = 'test';
      const lineItemPayload: BreakdownsPayload = {
        wbsBreakdowns: [],
        drawingBreakdowns: [],
        systemBreakdowns: [],
        totalLabor: 0,
        totalPrice: 0
      }
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getFinalPricingUsingLineItemData').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadFinalPricingUsingLineItemData({selectedEstimateId, lineItemPayload}) });

      expect(effects.loadFinalPricingUsingLineItemData$).toBeObservable(hot('-a', { a: new FinalPricingLoaded(response) }));
    });


    it('should handle load final pricing using line item data error', () => {
      const selectedEstimateId = 'test';
      const lineItemPayload: BreakdownsPayload = {
        wbsBreakdowns: [],
        drawingBreakdowns: [],
        systemBreakdowns: [],
        totalLabor: 0,
        totalPrice: 0
      }
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getFinalPricingUsingLineItemData = () => throwError('error');

      actions = hot('-a-|', { a: new LoadFinalPricingUsingLineItemData({selectedEstimateId, lineItemPayload}) });

      expect(effects.loadFinalPricingUsingLineItemData$).toBeObservable(hot('-a-|', { a: new FinalPricingLoadError('error') }));
    });

    it('should update final pricing', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveFinalPricing').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateFinalPricingPayloadModel(<any>{}) });

      expect(effects.updateFinalPricing$).toBeObservable(hot('-(a)', { a: new CreateFinalPricingPayloadModelSaved(<any>{}) }));
    });

    it('should handle update finaly pricing error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveFinalPricing = () => throwError('error');

      actions = hot('-a-|', { a: new CreateFinalPricingPayloadModel(<any>{}) });

      expect(effects.updateFinalPricing$).toBeObservable(hot('-a-|', { a: new CreateFinalPricingPayloadModelSaveError('error') }));
    });

    it('should load breakdown factoring', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'getBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new LoadBreakdown() });

      expect(effects.loadBreakdownFactoring$).toBeObservable(hot('-a', { a: new BreakdownLoaded(response) }));
    });

    it('should handle load breakdown factoring error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.getBreakdown = () => throwError('error');

      actions = hot('-a-|', { a: new LoadBreakdown() });

      expect(effects.loadBreakdownFactoring$).toBeObservable(hot('-a-|', { a: new FinalPricingLoadError('error') }));
    });

    it('should update breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new CreateBreakdownPayloadModel(<any>{}) });

      expect(effects.updateBreakdowns$).toBeObservable(hot('-(ab)', { a: new CreateBreakdownPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should handle update breakdown error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveBreakdown = () => throwError('error');

      actions = hot('-a-|', { a: new CreateBreakdownPayloadModel(<any>{}) });

      expect(effects.updateBreakdowns$).toBeObservable(hot('-a-|', { a: new CreateBreakdownPayloadModelSaveError('error') }));
    });

    it('should update global factor breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new UpdateGlobalFactorsModel(<any>{}) });

      expect(effects.updateGlobalFactorBreakdowns$).toBeObservable(hot('-(ab)', { a: new CreateBreakdownPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should handle update global factor breakdown error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveBreakdown = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateGlobalFactorsModel(<any>{}) });

      expect(effects.updateGlobalFactorBreakdowns$).toBeObservable(hot('-a-|', { a: new CreateBreakdownPayloadModelSaveError('error') }));
    });

    it('should update systems breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new UpdateSystemsBreakdownsModel(<any>{}) });

      expect(effects.updateSystemBreakdowns$).toBeObservable(hot('-(ab)', { a: new CreateBreakdownPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should handle update systems error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveBreakdown = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateSystemsBreakdownsModel(<any>{}) });

      expect(effects.updateSystemBreakdowns$).toBeObservable(hot('-a-|', { a: new CreateBreakdownPayloadModelSaveError('error') }));
    });

    it('should update drawings breakdown', () => {
      const response = <any>{};
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(response));

      actions = hot('-a', { a: new UpdateDrawingsBreakdownsModel(<any>{}) });

      expect(effects.updateDrawingBreakdowns$).toBeObservable(hot('-(ab)', { a: new CreateBreakdownPayloadModelSaved(<any>{}), b: new LoadFinalPricing() }));
    });

    it('should handle update drawings breakdown error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveBreakdown = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateDrawingsBreakdownsModel(<any>{}) });

      expect(effects.updateDrawingBreakdowns$).toBeObservable(hot('-a-|', { a: new CreateBreakdownPayloadModelSaveError('error') }));
    });

    it('should update wbs breakdowns', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      spyOn(closeoutService, 'saveBreakdown').and.returnValue(of(<any>{}));

      actions = hot('-a', { a: new UpdateWbsBreakdownsModel(<any>{}) });

      expect(effects.updateWbsBreakdowns$).toBeObservable(
        hot('-(ab)', { a: new CreateBreakdownPayloadModelSaved(<any>{}), b: new LoadFinalPricing() })
      );
    });

    it('should handle update wbs breakdowns error', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      closeoutService.saveBreakdown = () => throwError('error');

      actions = hot('-a-|', { a: new UpdateWbsBreakdownsModel(<any>{}) });

      expect(effects.updateWbsBreakdowns$).toBeObservable(
        hot('-a-|', { a: new CreateBreakdownPayloadModelSaveError('error') })
      );
    });
  });
});
