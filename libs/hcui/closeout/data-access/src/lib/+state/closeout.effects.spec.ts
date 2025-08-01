import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import {
  AllLaborPayloadModel,
  BreakdownsPayload,
  CloseoutQuote,
  CloseoutQuoteResponse,
  FinalPricingAdjustmentResponse,
  FinalPricingPayloadModel,
  FinalPricingTOMmodel,
  LaborPayloadModel,
  LaborPricingModel,
  MaterialPricingModel,
  QuoteType,
  RentalEquipmentPricingModel,
} from '../models';
import { CloseoutService } from '../services/closeout.service';
import * as CloseoutActions from './closeout.actions';
import { CloseoutEffects, ngrxSignalr } from './closeout.effects';
import { CloseoutFacade } from './closeout.facade';
import { LaborSection } from './closeout.reducer';
import { CLOSEOUT_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/closeout/tokens';
import { ISignalRHub, signalrHubUnstarted } from 'ngrx-signalr-core';

describe('CloseoutEffects', () => {
  let actions: Observable<any>;
  let effects: CloseoutEffects;
  let closeoutService: CloseoutService;

  const closeoutHubStub = {
    hubName: 'QuotesHub',
    url: 'http://closeout.service/quotes',
  };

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
      estimates: { selectedEstimate: { id: 'est-1' } },
    };

    closeoutService = MockService(CloseoutService);
    spyOnAllFunctions(closeoutService);

    const closeoutFacadeStub: CloseoutFacade = <any>{
      closeoutState$: of(<any>{}),
      raiseApiError: function () {},
      breakdown$: of(<any>{}),
      finalPricing$: of(<any>{}),
      labor$: of(<any>{}),

      get lineItemBreakdowns$() {
        return of({});
      },
      get lineItemTotalLaborAndTotalPrice$() {
        return of({
          totalPrice: 100,
          totalLabor: 200,
        });
      },
      sub$: of(<any>{
        groups: [{ id: 1, subContractors: [{ id: 11 }] }, { id: 2 }, { id: 3 }],
      }),
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CloseoutEffects,
        { provide: CloseoutService, useValue: closeoutService },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        provideMockActions(() => actions),
        provideMockStore({ initialState }),
        { provide: CLOSEOUT_HUB_HOST_URI_BASE, useFactory: () => closeoutHubStub },
      ],
    });

    effects = TestBed.inject(CloseoutEffects);
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('Load Closeout', () => {
    it('should load labour', () => {
      jest.spyOn(closeoutService, 'getLabor').mockReturnValue(of({ id: 'mock' } as LaborPayloadModel));
      actions = hot('-a-|', { a: new CloseoutActions.LoadLabor() });

      expect(effects.loadLabor$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LaborLoaded(<any>{ id: 'mock' }) })
      );
    });

    it('should handle load labour error', () => {
      const error = new Error('error');
      jest.spyOn(closeoutService, 'getLabor').mockReturnValue(throwError(() => error));

      actions = hot('-a-|', { a: new CloseoutActions.LoadLabor() });

      expect(effects.loadLabor$).toBeObservable(hot('-a-|', { a: new CloseoutActions.LaborLoadError(error) }));
    });
  });

  describe('loadTotalLaborAndTotalPriceFromLineItem$', () => {
    it('should call getTotalLaborFromLineItem() and getTotalPriceFromLineItem() methods and dispatch loadTotalLaborAndTotalPriceFromLineItemSuccess() action when service result is valid', () => {
      const serviceGetTotalLaborFromLineItemSpy = jest
        .spyOn(closeoutService, 'getTotalLaborFromLineItem')
        .mockReturnValue(of(10));
      const serviceGetTotalPriceFromLineItemSpy = jest
        .spyOn(closeoutService, 'getTotalPriceFromLineItem')
        .mockReturnValue(of(12));
      actions = hot('-a-|', {
        a: CloseoutActions.loadTotalLaborAndTotalPriceFromLineItem({ selectedEstimateId: 'test' }),
      });

      expect(effects.loadTotalLaborAndTotalPriceFromLineItem$).toBeObservable(
        hot('-a-|', {
          a: CloseoutActions.loadTotalLaborAndTotalPriceFromLineItemSuccess({
            totalPrice: 12,
            totalLabor: 10,
          }),
        })
      );
      setTimeout(() => {
        expect(serviceGetTotalLaborFromLineItemSpy).toHaveBeenCalled();
        expect(serviceGetTotalPriceFromLineItemSpy).toHaveBeenCalled();
      }, 0);
    });

    it('should dispatch loadTotalLaborAndTotalPriceFromLineItemFailure action when there is an error thrown by closeoutService.loadTotalLaborFromLineItem()', () => {
      const error = new Error('error');
      closeoutService.getTotalLaborFromLineItem = () => throwError(() => error);
      closeoutService.getTotalPriceFromLineItem = () => throwError(() => error);

      actions = hot('-a-|', {
        a: CloseoutActions.loadTotalLaborAndTotalPriceFromLineItem({ selectedEstimateId: 'test' }),
      });

      expect(effects.loadTotalLaborAndTotalPriceFromLineItem$).toBeObservable(
        hot('-a-|', {
          a: CloseoutActions.loadTotalLaborAndTotalPriceFromLineItemFailure({
            error: error,
          }),
        })
      );
    });
  });

  describe('loadLaborDetailFromLineItem$', () => {
    it('should call getLaborDetailFromLineItem() method and dispatch loadLaborDetailFromLineItemSuccess() action when service result is valid', () => {
      const serviceSpy = jest
        .spyOn(closeoutService, 'getLaborDetailFromLineItem')
        .mockReturnValue(of({ item1: [], item2: [] }));

      actions = hot('-a-|', { a: new CloseoutActions.LoadLaborDetailFromLineItem('test') });

      expect(effects.loadLaborDetailFromLineItem$).toBeObservable(
        hot('-a-|', {
          a: new CloseoutActions.LoadLaborDetailFromLineItemSuccess({ drawingBreakdowns: [], wbsBreakdowns: [] }),
        })
      );
      setTimeout(() => {
        expect(serviceSpy).toHaveBeenCalledWith('test'), 0;
      });
    });

    it('should dispatch loadLineItemError action when there is an error thrown by closeoutService.getLaborDetailFromEstimateLineItem()', () => {
      const error = new Error('error');
      closeoutService.getLaborDetailFromLineItem = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.LoadLaborDetailFromLineItem('test') });

      expect(effects.loadLaborDetailFromLineItem$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LoadLineItemError(error) })
      );
    });
  });

  describe('adjustments$', () => {
    it('should update rental equipment', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      jest.spyOn(closeoutService, 'adjustRentalEquipment').mockReturnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateRentalEquipmentPricingModel(data) });

      expect(effects.updateRentalEquipmentFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.RentalEquipmentUpdated(response) })
      );
    });

    it('should handle update rental equipment error', () => {
      const error = new Error('error');
      closeoutService.adjustRentalEquipment = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateRentalEquipmentPricingModel(<any>{}) });

      expect(effects.updateRentalEquipmentFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error) })
      );
    });

    it('should update general expense', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      jest.spyOn(closeoutService, 'adjustGeneralExpense').mockReturnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateGeneralExpensePricingModel(data) });

      expect(effects.updateGeneralExpenseFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.GeneralExpenseUpdated(response) })
      );
    });

    it('should handle update general expense error', () => {
      const error = new Error('error');
      closeoutService.adjustGeneralExpense = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateGeneralExpensePricingModel(<any>{}) });

      expect(effects.updateGeneralExpenseFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error) })
      );
    });

    it('should update subcontractor', () => {
      const data: RentalEquipmentPricingModel = <any>{};
      const response: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };

      jest.spyOn(closeoutService, 'adjustSubContractor').mockReturnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateSubContractorsPricingModel(data) });

      expect(effects.updateSubContractorsFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.SubContractorUpdated(response) })
      );
    });

    it('should handle update subcontractor error', () => {
      const error = new Error('error');
      closeoutService.adjustSubContractor = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateSubContractorsPricingModel(<any>{}) });

      expect(effects.updateSubContractorsFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error) })
      );
    });

    it('should update project totals', () => {
      const data: FinalPricingPayloadModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };

      jest.spyOn(closeoutService, 'updateFinalPricingTotals').mockReturnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateTotals(data) });

      expect(effects.updateFinalPricingTotals$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.FinalPricingTotalsUpdated(response) })
      );
    });

    it('should handle update projected totals error', () => {
      const error = new Error('error');
      closeoutService.updateFinalPricingTotals = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateTotals(<any>{}) });

      expect(effects.updateFinalPricingTotals$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error) })
      );
    });

    it('should update material final pricing', () => {
      const data: MaterialPricingModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };
      jest.spyOn(closeoutService, 'updateMaterialPricing').mockReturnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateMaterialPricingModel(data) });

      expect(effects.updateMaterialFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.MaterialPricingUpdated(response) })
      );
    });

    it('should handle update material final pricing error', () => {
      const error = new Error('error');
      closeoutService.updateMaterialPricing = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateMaterialPricingModel(<any>{}) });

      expect(effects.updateMaterialFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error) })
      );
    });

    it('should update labor final pricing', () => {
      const data: LaborPricingModel = <any>{};
      const response: FinalPricingTOMmodel = { tax: 1, overhead: 1, markup: 1, projectTotal: 1, total: 1 };
      jest.spyOn(closeoutService, 'updateLaborPricing').mockReturnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.UpdateLaborPricingModel(data) });

      expect(effects.updateLaborFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LaborPricingUpdated(response) })
      );
    });

    it('should handle update labor final pricing error', () => {
      const error = new Error('error');
      closeoutService.updateLaborPricing = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateLaborPricingModel(<any>{}) });

      expect(effects.updateLaborFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error) })
      );
    });

    it('should load total labor', () => {
      const response: AllLaborPayloadModel = <any>{};
      jest.spyOn(closeoutService, 'getTotalLabor').mockReturnValue(of(response));

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalLabor() });
      expect(effects.loadTotalLabor$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.TotalLaborLoaded(response) })
      );
    });

    it('should handle load total labor error', () => {
      const error = new Error('error');
      closeoutService.getTotalLabor = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalLabor() });

      expect(effects.loadTotalLabor$).toBeObservable(hot('-a-|', { a: new CloseoutActions.LaborLoadError(error) }));
    });

    it('should load total labor using line item data', () => {
      const response: AllLaborPayloadModel = <any>{};
      jest.spyOn(closeoutService, 'getTotalLaborUsingLineItemData').mockReturnValue(of(response));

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
      const error = new Error('error');
      closeoutService.getTotalLaborUsingLineItemData = () => throwError(() => error);

      const payload: BreakdownsPayload = {
        wbsBreakdowns: [],
        drawingBreakdowns: [],
        systemBreakdowns: [],
        totalLabor: 0,
        totalPrice: 0,
      };

      actions = hot('-a-|', { a: new CloseoutActions.LoadTotalLaborUsingLineItemData(payload) });

      expect(effects.loadTotalLaborUsingLineItemData$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.LaborLoadError(error) })
      );
    });

    it('should save labor', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveLabor').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.CreateLaborPayloadModel(<any>{}) });

      expect(effects.saveLabor$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateLaborPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle save labor error', () => {
      const error = new Error('error');
      closeoutService.saveLabor = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.CreateLaborPayloadModel(<any>{}) });

      expect(effects.saveLabor$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateEquipmentPayloadModelSaveError(error) })
      );
    });

    it('should start Direct labor review', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveLabor').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.StartLabor(LaborSection.Direct) });

      expect(effects.startReview$).toBeObservable(
        hot('-a', { a: new CloseoutActions.LaborStarted(LaborSection.Direct) })
      );
    });

    it('should handle start Direct labor review error', () => {
      const error = new Error('error');
      closeoutService.saveLabor = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.StartLabor(LaborSection.Direct) });

      expect(effects.startReview$).toBeObservable(hot('-a-|', { a: new CloseoutActions.LaborStartedError(error) }));
    });

    it('should start Breakdown labor review', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveLabor').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.StartLabor(LaborSection.Breakdown) });

      expect(effects.startReview$).toBeObservable(
        hot('-a', { a: new CloseoutActions.LaborStarted(LaborSection.Breakdown) })
      );
    });

    it('should handle start Breakdown labor review error', () => {
      const error = new Error('error');
      closeoutService.saveLabor = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.StartLabor(LaborSection.Breakdown) });

      expect(effects.startReview$).toBeObservable(hot('-a-|', { a: new CloseoutActions.LaborStartedError(error) }));
    });

    it('should start Indirect labor review', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveLabor').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.StartLabor(LaborSection.Indirect) });

      expect(effects.startReview$).toBeObservable(
        hot('-a', { a: new CloseoutActions.LaborStarted(LaborSection.Indirect) })
      );
    });

    it('should handle start Indirect labor review error', () => {
      const error = new Error('error');
      closeoutService.saveLabor = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.StartLabor(LaborSection.Indirect) });

      expect(effects.startReview$).toBeObservable(hot('-a-|', { a: new CloseoutActions.LaborStartedError(error) }));
    });

    it('should load equipment', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'getEquipment').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.LoadEquipment() });

      expect(effects.loadEquipment$).toBeObservable(hot('-a', { a: new CloseoutActions.EquipmentLoaded(response) }));
    });

    it('should handle load equipment error', () => {
      const error = new Error('error');
      closeoutService.getEquipment = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.LoadEquipment() });

      expect(effects.loadEquipment$).toBeObservable(hot('-a-|', { a: new CloseoutActions.EquipmentLoadError(error) }));
    });

    it('should save equipment', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveEquipment').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.CreateEquipmentPayloadModel(<any>{}) });

      expect(effects.saveEquipment$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateEquipmentPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle save equipment error', () => {
      const error = new Error('error');
      closeoutService.saveEquipment = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.CreateEquipmentPayloadModel(<any>{}) });

      expect(effects.saveEquipment$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateEquipmentPayloadModelSaveError(error) })
      );
    });

    it('should load general expense', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'getGeneralExpense').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.LoadGeneralExpense() });

      expect(effects.loadGeneralExpenses$).toBeObservable(
        hot('-a', { a: new CloseoutActions.GeneralExpenseLoaded(response) })
      );
    });

    it('should handle load general expense error', () => {
      const error = new Error('error');
      closeoutService.getGeneralExpense = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.LoadGeneralExpense() });

      expect(effects.loadGeneralExpenses$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.GeneralExpenseLoadError(error) })
      );
    });

    it('should save general expense', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveGeneralExpense').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.CreateGeneralExpensePayloadModel(<any>{}) });

      expect(effects.saveGeneralExpense$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateGeneralExpensePayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle save general expense error', () => {
      const error = new Error('error');
      closeoutService.saveGeneralExpense = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.CreateGeneralExpensePayloadModel(<any>{}) });

      expect(effects.saveGeneralExpense$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateGeneralExpensePayloadModelSaveError(error) })
      );
    });

    it('should load subcontractors', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'getSub').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.LoadSub() });

      expect(effects.loadSub$).toBeObservable(hot('-a', { a: new CloseoutActions.SubLoaded(response) }));
    });

    it('should handle load subcontractors error', () => {
      const error = new Error('error');
      closeoutService.getSub = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.LoadSub() });

      expect(effects.loadSub$).toBeObservable(hot('-a-|', { a: new CloseoutActions.SubLoadError(error) }));
    });

    it('should save subcontractors', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveSub').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.CreateSubPayloadModel(<any>{}) });

      expect(effects.saveSub$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateSubPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle save subcontractors error', () => {
      const error = new Error('error');
      closeoutService.saveSub = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.CreateSubPayloadModel(<any>{}) });

      expect(effects.saveSub$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateSubPayloadModelSaveError(error) })
      );
    });

    [{ id: 2 }, { id: 5 }].forEach((testData) => {
      it('should update subcontractors', () => {
        const response = <any>{};
        jest.spyOn(closeoutService, 'saveSub').mockReturnValue(of(response));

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
      const error = new Error('error');
      closeoutService.saveSub = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateSubPayloadModel(<any>{}) });

      expect(effects.updateSub$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateSubPayloadModelSaveError(error) })
      );
    });

    it('should update subcontractor quote', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveSub').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.UpdateQuoteSubPayloadModel(<any>{ id: 'sub-1' }) });

      expect(effects.updateQuote$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateSubPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle update subcontractor quote error', () => {
      const error = new Error('error');
      closeoutService.saveSub = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateQuoteSubPayloadModel(<any>{}) });

      expect(effects.updateQuote$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateSubPayloadModelSaveError(error) })
      );
    });

    it('should load final pricing', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'getFinalPricing').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.LoadFinalPricing() });

      expect(effects.loadFinalPricing$).toBeObservable(
        hot('-a', { a: new CloseoutActions.FinalPricingLoaded(response) })
      );
    });

    it('should handle load final pricing error', () => {
      const error = new Error('error');
      closeoutService.getFinalPricing = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.LoadFinalPricing() });

      expect(effects.loadFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.FinalPricingLoadError(error) })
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
      jest.spyOn(closeoutService, 'getFinalPricingUsingLineItemData').mockReturnValue(of(response));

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
      const error = new Error('error');
      closeoutService.getFinalPricingUsingLineItemData = () => throwError(() => error);

      actions = hot('-a-|', { a: CloseoutActions.loadFinalPricingUsingLineItem({ estimateId, lineItemPayload }) });

      expect(effects.loadFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.FinalPricingLoadError(error) })
      );
    });

    [{ id: 2 }, { id: 5 }].forEach((testData) => {
      it('should update final pricing', () => {
        const response = <any>{};
        jest.spyOn(closeoutService, 'saveFinalPricing').mockReturnValue(of(response));

        actions = hot('-a', { a: new CloseoutActions.CreateFinalPricingPayloadModel(<any>{ id: testData.id }) });

        expect(effects.updateFinalPricing$).toBeObservable(
          hot('-(a)', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaved(<any>{}) })
        );
      });
    });

    it('should handle update finaly pricing error', () => {
      const error = new Error('error');
      closeoutService.saveFinalPricing = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModel(<any>{}) });

      expect(effects.updateFinalPricing$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error) })
      );
    });

    it('should load breakdown factoring', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'getBreakdown').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.LoadBreakdown() });

      expect(effects.loadBreakdownFactoring$).toBeObservable(
        hot('-a', { a: new CloseoutActions.BreakdownLoaded(response) })
      );
    });

    it('should handle load breakdown factoring error', () => {
      const error = new Error('error');
      closeoutService.getBreakdown = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.LoadBreakdown() });

      expect(effects.loadBreakdownFactoring$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.FinalPricingLoadError(error) })
      );
    });

    it('should update breakdown', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveBreakdown').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.CreateBreakdownPayloadModel(<any>{}) });

      expect(effects.updateBreakdowns$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateBreakdownPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle update breakdown error', () => {
      const error = new Error('error');
      closeoutService.saveBreakdown = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.CreateBreakdownPayloadModel(<any>{}) });

      expect(effects.updateBreakdowns$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateBreakdownPayloadModelSaveError(error) })
      );
    });

    it('should update global factor breakdown', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveBreakdown').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.UpdateGlobalFactorsModel(<any>{}) });

      expect(effects.updateGlobalFactorBreakdowns$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateBreakdownPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle update global factor breakdown error', () => {
      const error = new Error('error');
      closeoutService.saveBreakdown = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateGlobalFactorsModel(<any>{}) });

      expect(effects.updateGlobalFactorBreakdowns$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateBreakdownPayloadModelSaveError(error) })
      );
    });

    it('should update systems breakdown', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveBreakdown').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.UpdateSystemsBreakdownsModel(<any>{}) });

      expect(effects.updateSystemBreakdowns$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateBreakdownPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle update systems error', () => {
      const error = new Error('error');
      closeoutService.saveBreakdown = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateSystemsBreakdownsModel(<any>{}) });

      expect(effects.updateSystemBreakdowns$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateBreakdownPayloadModelSaveError(error) })
      );
    });

    it('should update drawings breakdown', () => {
      const response = <any>{};
      jest.spyOn(closeoutService, 'saveBreakdown').mockReturnValue(of(response));

      actions = hot('-a', { a: new CloseoutActions.UpdateDrawingsBreakdownsModel(<any>{}) });

      expect(effects.updateDrawingBreakdowns$).toBeObservable(
        hot('-(ab)', {
          a: new CloseoutActions.CreateBreakdownPayloadModelSaved(<any>{}),
          b: new CloseoutActions.LoadFinalPricing(),
        })
      );
    });

    it('should handle update drawings breakdown error', () => {
      const error = new Error('error');
      closeoutService.saveBreakdown = () => throwError(() => error);

      actions = hot('-a-|', { a: new CloseoutActions.UpdateDrawingsBreakdownsModel(<any>{}) });

      expect(effects.updateDrawingBreakdowns$).toBeObservable(
        hot('-a-|', { a: new CloseoutActions.CreateBreakdownPayloadModelSaveError(error) })
      );
    });
  });

  describe('loadBreakdownUsingLineItem$', () => {
    it('should emit a loadBreakdownUsingLineItemSuccess action with the estimateId set in the data object retrieved from the service', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'getBreakdownUsingLineItemData').mockReturnValue(responseStub);

      const subject = TestBed.inject(CloseoutEffects);
      actions = hot('-a', { a: CloseoutActions.loadBreakdownUsingLineItem({ data: <any>{}, estimateId: 'estId' }) });

      expect(subject.loadBreakdownFactoringUsingLineItemData$).toBeObservable(
        hot('--a', {
          a: CloseoutActions.loadBreakdownUsingLineItemSuccess({ data: <any>{ estimateId: 'estId' } }),
        })
      );
    });

    it('should emit loadFinalPricingUsingLineItemFailure action on error received from server', () => {
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'getBreakdownUsingLineItemData').mockReturnValue(responseStub);

      actions = hot('-a', { a: CloseoutActions.loadBreakdownUsingLineItem });

      expect(effects.loadBreakdownFactoringUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.loadFinalPricingUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('createBreakdownPayloadModelUsingLineItem$', () => {
    it('should emit a createBreakdownPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } });
      jest.spyOn(closeoutService, 'saveBreakdownUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveBreakdownUsingLineItemData').mockReturnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      actions = hot('-a', {
        a: CloseoutActions.createBreakdownPayloadModelUsingLineItem({
          data: <any>{ selectedBreakdown: <any>{} },
          estimateId: 'estId',
        }),
      });

      expect(effects.createBreakdownsUsingLineItemData$).toBeObservable(
        hot('-a', {
          a: CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error: 'error' }),
        })
      );
    });
  });

  describe('createLaborPayloadModelUsingLineItem$', () => {
    it('should emit createLaborPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'saveLaborUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveLaborUsingLineItemData').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.createLaborPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(effects.saveLaborUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createLaborPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('saveEquipmentUsingLineItemData$', () => {
    it('should emit createEquipmentPayloadModelUsingLineItemSuccess and CreateLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'saveEquipment').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveEquipment').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.createEquipmentPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(effects.saveEquipmentUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createEquipmentPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('saveSubPayloadModelUsingLineItem$', () => {
    it('should emit a createSubPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
      const responseStub = cold('-a|', { a: <any>{ id: '123', estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'saveSub').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveSub').mockReturnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      actions = hot('-a', {
        a: CloseoutActions.saveSubPayloadModelUsingLineItem({ data: <any>{ id: 1 } }),
      });

      expect(effects.saveSubUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateSubPayloadModelUsingLineItem$', () => {
    [{ id: 2 }, { id: 5 }].forEach((testData) => {
      it('should emit a createSubPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
        const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
        jest.spyOn(closeoutService, 'saveSub').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveSub').mockReturnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      actions = hot('-a', {
        a: CloseoutActions.updateSubPayloadModelUsingLineItem({ data: <any>{ id: 1 }, estimateId: 'estId' }),
      });

      expect(effects.updateSubUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateQuoteUsingLineItemData$', () => {
    it('should emit a createSubPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'saveSub').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveSub').mockReturnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      actions = hot('-a', {
        a: CloseoutActions.updateQuoteSubPayloadModelUsingLineItem({ data: <any>{ id: 11 }, estimateId: 'estId' }),
      });

      expect(effects.updateQuoteUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('createLaborPayloadModelUsingLineItem$', () => {
    it('should emit createLaborPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'saveLaborUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveLaborUsingLineItemData').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.createLaborPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(effects.saveLaborUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createLaborPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('saveEquipmentUsingLineItemData', () => {
    it('should emit createEquipmentPayloadModelUsingLineItemSuccess and createLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'saveEquipment').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveEquipment').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.createEquipmentPayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(effects.saveEquipmentUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createEquipmentPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateSubPayloadModelUsingLineItem$', () => {
    [{ id: 2 }, { id: 5 }].forEach((testData) => {
      it('should emit a createSubPayloadModelUsingLineItemSuccess and createLineItemPayload actions', () => {
        const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
        jest.spyOn(closeoutService, 'saveSub').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveSub').mockReturnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      actions = hot('-a', {
        a: CloseoutActions.updateSubPayloadModelUsingLineItem({ data: <any>{ id: 1 }, estimateId: 'estId' }),
      });

      expect(effects.updateSubUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateMaterialFinalPricingUsingLineItemData$', () => {
    it('should emit a updateMaterialPricingModelUsingLineItemSuccess action', () => {
      const responseStub = cold('-a|', { a: <any>{} }, null);
      jest.spyOn(closeoutService, 'updateMaterialPricingUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'updateMaterialPricingUsingLineItemData').mockReturnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      actions = hot('-a', {
        a: CloseoutActions.updateMaterialPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(effects.updateMaterialFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateLaborFinalPricingUsingLineItemData$', () => {
    it('should emit a updateLaborPricingModelUsingLineItemSuccess action', () => {
      const responseStub = cold('-a|', { a: <any>{} }, null);
      jest.spyOn(closeoutService, 'updateLaborPricingUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'updateLaborPricingUsingLineItemData').mockReturnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      actions = hot('-a', {
        a: CloseoutActions.updateLaborPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(effects.updateLaborFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateRentalEquipmentFinalPricingUsingLineItemData$', () => {
    it('should emit a updateRentalEquipmentPricingModelUsingLineItemSuccess action', () => {
      const closeoutService = TestBed.inject(CloseoutService);
      const responseStub = cold('-a|', { a: <any>{} }, null);
      jest.spyOn(closeoutService, 'adjustRentalEquipmentUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'adjustRentalEquipmentUsingLineItemData').mockReturnValue(responseStub);

      TestBed.inject(CloseoutFacade);
      actions = hot('-a', {
        a: CloseoutActions.updateRentalEquipmentPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(effects.updateRentalEquipmentFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateGlobalFactorBreakdownsUsingLineItemData', () => {
    it('should emit createBreakdownPayloadModelUsingLineItemSuccess and createLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'saveBreakdownUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveBreakdownUsingLineItemData').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.updateGlobalFactorsModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(effects.updateGlobalFactorBreakdownsUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateDrawingBreakdownsUsingLineItemData', () => {
    it('should emit createBreakdownPayloadModelUsingLineItemSuccess and createLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'saveBreakdownUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveBreakdownUsingLineItemData').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.updateDrawingsBreakdownsModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(effects.updateDrawingBreakdownsUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateWbsBreakdownsUsingLineItemData', () => {
    it('should emit createBreakdownPayloadModelUsingLineItemSuccess and createLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'saveBreakdownUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveBreakdownUsingLineItemData').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.updateWbsBreakdownsModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(effects.updateWbsBreakdownsUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('saveGeneralExpenseUsingLineItemData', () => {
    it('should emit createGeneralExpensePayloadModelUsingLineItemSuccess and createLineItemPayload actions with the data object retrieved from the service and the estimateId', () => {
      const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
      jest.spyOn(closeoutService, 'saveGeneralExpense').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveGeneralExpense').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.createGeneralExpensePayloadModelUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(effects.saveGeneralExpenseUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createGeneralExpensePayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateSubContractorsFinalPricingUsingLineItemData', () => {
    it('should emit updateSubContractorsPricingModelUsingLineItemSuccess with the data object retrieved from the service', () => {
      const responseStub = cold('-a|', { a: <any>{ total: 300 } }, null);
      jest.spyOn(closeoutService, 'adjustSubContractorUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'adjustSubContractorUsingLineItemData').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.updateSubContractorsPricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(effects.updateSubContractorsFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateFinalPricingTotalsUsingLineItemData', () => {
    it('should emit updateTotalsUsingLineItemSuccess with the data object retrieved from the service', () => {
      const responseStub = cold('-a|', { a: <any>{ total: 300 } }, null);
      jest.spyOn(closeoutService, 'updateFinalPricingTotalsUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'updateFinalPricingTotalsUsingLineItemData').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.updateTotalsUsingLineItem({ data: <any>{} }),
      });

      expect(effects.updateFinalPricingTotalsUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('createLineItemPayload', () => {
    it('should emit loadFinalPricingUsingLineItem', () => {
      const closeoutFacade = TestBed.inject(CloseoutFacade);

      let lineItemBreakdowns = {
        drawingBreakdowns: [{ name: 'drawings', summaryLaborHours: 1.66 }],
        wbsBreakdowns: [{ name: 'wbs', summaryLaborHours: 1.66 }],
      };

      let lineItemTotalLaborAndTotalPrice = {
        totalPrice: 100,
        totalLabor: 200,
      };

      jest
        .spyOn(closeoutFacade, 'lineItemTotalLaborAndTotalPrice$', 'get')
        .mockReturnValue(of(lineItemTotalLaborAndTotalPrice));
      jest.spyOn(closeoutFacade, 'lineItemBreakdowns$', 'get').mockReturnValue(of(lineItemBreakdowns));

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
              totalLabor: 200,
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
        const responseStub = cold('-a|', { a: <any>{ estimateId: 'estId' } }, null);
        jest.spyOn(closeoutService, 'saveLaborUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'saveLaborUsingLineItemData').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.startLaborUsingLineItem({ data: <any>{}, estimateId: 'estId' }),
      });

      expect(effects.startReviewUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.startLaborUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  describe('updateGeneralExpenseFinalPricingUsingLineItemData', () => {
    it('should emit updateGeneralExpensePricingModelUsingLineItemSuccess with the data object retrieved from the service', () => {
      const responseStub = cold('-a|', { a: <any>{ total: 300 } }, null);
      jest.spyOn(closeoutService, 'adjustGeneralExpenseUsingLineItemData').mockReturnValue(responseStub);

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
      const responseStub = cold('#', null, 'error');
      jest.spyOn(closeoutService, 'adjustGeneralExpenseUsingLineItemData').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.updateGeneralExpensePricingModelUsingLineItem({ data: <any>{} }),
      });

      expect(effects.updateGeneralExpenseFinalPricingUsingLineItemData$).toBeObservable(
        hot('-a', { a: CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' }) })
      );
    });
  });

  it('should log error in apiErrorRaise method for HttpErrorResponse instance', () => {
    const errorResponse = new HttpErrorResponse({
      error: '404 error',
      status: 404,
      statusText: 'Not Found',
    });
    closeoutService.saveLabor = () => throwError(() => errorResponse);

    actions = hot('-a-|', { a: new CloseoutActions.StartLabor(LaborSection.Breakdown) });

    expect(effects.startReview$).toBeObservable(
      hot('-a-|', { a: new CloseoutActions.LaborStartedError(errorResponse) })
    );
    setTimeout(() => {
      expect(effects.errorMessage.error).toBe('"Http failure response for (unknown url): 404 Not Found"');
      expect(effects.errorMessage.customText).toBe('Backend returned error message in action: StartLabor.');
    }, 0);
  });

  it('should log error in apiErrorRaise method for NOT HttpErrorResponse instance', () => {
    const errorResponse = new ErrorEvent('ERROR', { error: 400, message: 'error message' });
    closeoutService.saveLabor = () => throwError(() => errorResponse);

    actions = hot('-a-|', { a: new CloseoutActions.StartLabor(LaborSection.Breakdown) });

    expect(effects.startReview$).toBeObservable(
      hot('-a-|', { a: new CloseoutActions.LaborStartedError(errorResponse) })
    );
    setTimeout(() => {
      expect(effects.errorMessage.error).toBe('"error message"');
      expect(effects.errorMessage.customText).toBe('A client-side or network error occurred in action: StartLabor.');
    }, 0);
  });

  describe('loadQuotes$', () => {
    it('should dispatch an action to loadQuotesSuccess when loading quotes is successful', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);
      const responseStub = cold('a', { a: [{ id: 'quoteId', description: 'quote', estimateId: 'estimateId' }] });
      jest.spyOn(serviceStub, 'getQuotes').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutActions.loadQuotes({
          estimateId: 'estimateId',
        }),
      }) as any;

      expect(subject.loadQuotes$).toBeObservable(
        hot('-a', {
          a: CloseoutActions.loadQuotesSuccess({
            quotes: [{
              id: 'quoteId',
              description: 'quote',
              cost: undefined,
              costAdjAmount: undefined,
              costAdjPercent: undefined,
              estimateId: 'estimateId',
              markup: undefined,
              netCost: undefined,
              overhead: undefined,
              supplier: undefined,
              supplierId: undefined,
              tax: undefined,
              total: undefined
            }] as CloseoutQuote[]
          })
        })
      );
    });

    it('should dispatch an action to loadQuotesFailure when there has been error loading quotes', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quoteResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'getQuotes').mockReturnValue(quoteResponse);
      actions = hot('-a', {
        a: CloseoutActions.loadQuotes({
          estimateId: 'estimateId',
        }),
      }) as any;

      expect(subject.loadQuotes$).toBeObservable(hot('-a', { a: CloseoutActions.loadQuotesFailure(errorResponse) }));
    });
  });

   describe('quoteCreated$', () => {
    it('should dispatch an action to quoteCreatedSuccess when creating the quote is successful', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const quote: CloseoutQuote = {
        id: 'quoteId',
        estimateId: 'estimateId',
        description: 'quote',
        supplier: null,
        supplierId: null,
        cost: null,
        costAdjPercent: null,
        costAdjAmount: null,
        netCost: null,
        tax: null,
        overhead: null,
        markup: null,
        total: null
      };

       const quoteResponse: CloseoutQuoteResponse = {
        id: 'quoteId',
        estimateId: 'estimateId',
        description: 'quote',
        supplier: null,
        supplierId: null,
        cost: null,
        costAdjPercent: null,
        costAdjAmount: null,
        netCost: null,
        tax: null,
        overhead: null,
        markup: null,
        total: null,
        quoteType: QuoteType.Standard,
      };

      jest.spyOn(serviceStub, 'createQuote').mockReturnValue(of(quoteResponse));

      actions = hot('-a', {
        a: CloseoutActions.quoteCreated({ quote }),
      }) as any;

      expect(subject.quoteCreated$).toBeObservable(
        hot('-a', {
          a: CloseoutActions.quoteCreatedSuccess({ quote })
        })
      );
    });

    it('should dispatch an action to quoteCreatedFailure when there has been error creating the quote', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quote: CloseoutQuote = {
        id: 'quoteId',
        estimateId: 'estimateId',
        description: 'quote',
        supplier: null,
        cost: null,
        costAdjPercent: null,
        costAdjAmount: null,
        netCost: null,
        tax: null,
        overhead: null,
        markup: null,
        total: null
      };

      const quoteResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'createQuote').mockReturnValue(quoteResponse);
      actions = hot('-a', {
        a: CloseoutActions.quoteCreated({ quote }),
      }) as any;

      expect(subject.quoteCreated$).toBeObservable(
        hot('-a', { 
          a: CloseoutActions.quoteCreatedFailure({ quote }) 
        })
      );
    });
  });

  describe('createCloseoutQuotesHub$', () => {
    it('should call and return createSignalRHub with the correct parameters', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      actions = hot('-a', {
        a: CloseoutActions.createQuotesSignalR({ estimateId: 'estId' }),
      }) as any;

      expect(subject.createCloseoutQuotesHub$).toBeObservable(
        hot('-a', {
          a: {
            automaticReconnect: true,
            hubName: 'QuotesHub',
            type: '@ngrx/signalr/createHub',
            url: 'http://closeout.service/quotes?estimateId=estId'
          },
        })
      );
    });
  });

  describe('updateQuoteCost$', () => {
    it('should dispatch an action to updateQuoteCostSuccess when updating the quote cost is successful', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';
      const cost = 100;

      jest.spyOn(serviceStub, 'updateQuoteCost').mockReturnValue(of(<any>{}));

      actions = hot('-a', {
        a: CloseoutActions.updateQuoteCost({ quoteId, estimateId, cost }),
      }) as any;

      expect(subject.updateQuoteCost$).toBeObservable(
        hot('-a', {
          a: CloseoutActions.updateQuoteCostSent({ quoteId, cost }),
        })
      );
    });

    it('should dispatch an action to updateQuoteCostFailure when there has been error updating the quote cost', () => {
      const serviceStub = TestBed.inject(CloseoutService);
      const subject = TestBed.inject(CloseoutEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';
      const cost = 100;

      const quoteResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'updateQuoteCost').mockReturnValue(throwError(() => errorResponse));
      actions = hot('-a', {
        a: CloseoutActions.updateQuoteCost({ quoteId, estimateId, cost }),
      }) as any;

      expect(subject.updateQuoteCost$).toBeObservable(
        hot('-a', {
          a: CloseoutActions.updateQuoteCostFailure({ quoteId, error: errorResponse }),
        })
      );
    });
  });

  describe('listenToQuoteUpdates$', () => {
    it('should filter the hub', () => {
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      jest.spyOn(ngrxSignalr, 'startSignalRHub');

      actions = hot('a|', {
        a: signalrHubUnstarted({ hubName: 'QuotesHub', url: 'http://closeout.service/quotes' }),
      });

      const closeoutEffects = TestBed.inject(CloseoutEffects);
      let result = [];
      closeoutEffects.listenToQuoteUpdates$.subscribe((e) => result.push(e));
      expect(result[0]).toBeUndefined();
    });

    it('should start hub and handle "QuoteCostUpdated" event', () => {
      const updateResult:{ quoteId: string; cost: number; netCost: number; quoteTotal: number } = {
        quoteId: 'quoteId',
        cost: 100,
        netCost: 100,
        quoteTotal: 100,
      };

      const hub: any = {
        on: jest.fn(),
      };

      hub.on.mockImplementation((eventName) => {
        if (eventName === 'QuoteCostUpdated') {
          return of(updateResult);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'signalrHubUnstarted').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: "@ngrx/signalr/startHub",
          hub: _hub,
        };
      }) as any);
      

      actions = hot('a|', {
        a: signalrHubUnstarted({
          hubName: closeoutHubStub.hubName,
          url: closeoutHubStub.url,
        }),
      });

      const subject = TestBed.inject(CloseoutEffects);

      expect(subject.listenToQuoteUpdates$).toBeObservable(
        hot('(ab|)', {
          a: CloseoutActions.updateQuoteCostSuccess({ quoteId: updateResult.quoteId, cost: updateResult.cost, netCost: updateResult.netCost, quoteTotal: updateResult.quoteTotal }),
          b: expect.objectContaining({ type: "@ngrx/signalr/startHub" }),
        })
      );
    });
  });
});
