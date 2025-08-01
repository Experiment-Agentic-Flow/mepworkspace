import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { Store, StoreModule } from '@ngrx/store';
import { hot } from 'jest-marbles';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import { take } from 'rxjs/operators';
import { BreakdownsPayload, CloseoutQuote, ContractPayloadModel, SubContractorGroup } from '../models';
import { CloseoutService } from '../services/closeout.service';
import * as CloseoutActions from './closeout.actions';
import { CloseoutFacade } from './closeout.facade';
import { closeoutReducer, CloseoutState, initialCloseoutState } from './closeout.reducer';
import { closeoutQuery } from './closeout.selectors';
import { provideMockActions } from '@ngrx/effects/testing';

interface TestSchema {
  closeouts: CloseoutState;
}

describe('CloseoutFacade', () => {
  let actions$: ReplaySubject<any>;
  let facade: CloseoutFacade;
  let store: Store<TestSchema>;

  beforeEach(() => {
    @NgModule({
      imports: [
        HttpClientTestingModule,
        StoreModule.forFeature('closeout', closeoutReducer, { initialState: initialCloseoutState }),
      ],
      providers: [CloseoutFacade, { provide: CloseoutService, useValue: {} }, provideMockActions(() => actions$)],
    })
    class CustomFeatureModule {}

    @NgModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
    })
    class RootModule {}
    TestBed.configureTestingModule({ imports: [RootModule] });

    jest.clearAllMocks();
    actions$ = new ReplaySubject(1);
    store = TestBed.inject(Store);
    facade = TestBed.inject(CloseoutFacade);
  });

  // these 'onShow' observables all begin life as false
  it('LaborLandingShow() should next()', () => {
    facade.LaborLandingShow(true);
    expect(facade.onShowLaborLanding).toBeObservable(hot('a', { a: true }));
  });

  it('DirectLaborTotalsShow() should next()', () => {
    facade.DirectLaborTotalsShow(true);
    expect(facade.onShowDirectLaborTotals).toBeObservable(hot('a', { a: true }));
  });

  it('BreakdownDefineDDLShow() should next()', () => {
    facade.BreakdownDefineDDLShow(true);
    expect(facade.onshowDefineBreakdownDDL).toBeObservable(hot('a', { a: true }));
  });

  it('setCloseoutNavModel() should next()', () => {
    facade.setCloseoutNavModel(true);
    expect(facade.closeoutNavModel$).toBeObservable(hot('a', { a: true }));
  });

  it('sectionStarted() should dispatch StartLabor', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.sectionStarted(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.StartLabor(mock));
  });

  // Labor
  it('loadLabor() should dispatch LoadLabor', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.loadLabor();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.LoadLabor());
  });

  it('loadTotalLabor() should dispatch LoadTotalLabor', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.loadTotalLabor();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.LoadTotalLabor());
  });

  it('loadTotalLaborUsingEstimateLineItemData() should dispatch LoadTotalLaborUsingEstimateLineItemData', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.loadTotalLaborUsingLineItemData(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.LoadTotalLaborUsingLineItemData(mock));
  });

  it('saveLabor() should dispatch CreateLaborPayloadModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.saveLabor(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.CreateLaborPayloadModel(mock));
  });

  // Equipment
  it('loadEquipment() should dispatch LoadEquipment', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.loadEquipment();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.LoadEquipment());
  });

  it('unloadEquipment() should dispatch UnloadEquipment', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.unloadEquipment();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UnloadEquipment());
  });

  it('equipmentLoadErrorDispatch() should dispatch EquipmentLoadError', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.equipmentLoadErrorDispatch('err');
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.EquipmentLoadError('err'));
  });

  it('saveEquipment() should dispatch CreateEquipmentPayloadModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.saveEquipment(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.CreateEquipmentPayloadModel(mock));
  });

  // General expense
  it('loadGeneralExpense() should dispatch LoadGeneralExpense', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.loadGeneralExpense();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.LoadGeneralExpense());
  });

  it('unloadGeneralExpense() should dispatch UnloadGeneralExpense', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.unloadGeneralExpense();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UnloadGeneralExpense());
  });

  it('saveGeneralExpense() should dispatch CreateGeneralExpensePayloadModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.saveGeneralExpense(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.CreateGeneralExpensePayloadModel(mock));
  });

  //Quotes
  describe('update quotes', () => {
    it('startQuotesSignalR() should dispatch createQuotesSignalR', () => {
      const spy = jest.spyOn(store, 'dispatch');
      facade.startQuotesSignalR('estId');
      expect(spy).toHaveBeenCalledWith(CloseoutActions.createQuotesSignalR({ estimateId: 'estId' }));
    });

    it('updateQuoteCost() should dispatch updateQuoteCost', () => {
      const spy = jest.spyOn(store, 'dispatch');
      facade.updateQuoteCost('estId', 'quoteId', 100);
      expect(spy).toHaveBeenCalledWith(CloseoutActions.updateQuoteCost({ estimateId: 'estId', quoteId: 'quoteId', cost: 100 }));
    });

    it('should expose a success stream that emits when a quote cost has been updated', () => {
      const emits = [];
      const updatedQuote = { quoteId: 'quoteId', cost: 100 , netCost: 90, quoteTotal: 110, type: '[Closeout] Update Quote Cost Success' };
      facade.quoteUpdatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutActions.updateQuoteCostSuccess({ quoteId: 'quoteId', cost: 100 , netCost: 90, quoteTotal: 110 }));

      // Assert
      expect(emits[0]).toEqual(updatedQuote);
    });
  });

  describe('loadQuotes', () => {
    it('should dispatch an action containing the estimateId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.loadQuotes('estimateId');

      expect(dispatchSpy).toHaveBeenCalledWith(CloseoutActions.loadQuotes({ estimateId: 'estimateId' }));
    });

    it('should expose a success stream that emits the quotes that have successfully loaded', () => {
      const emits = [];
      const loadedQuotes = [{ description: 'quote-1' }, { description: 'quote-2'}] as CloseoutQuote[];
      facade.quoteLoadedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutActions.loadQuotesSuccess({ quotes: loadedQuotes }));

      // Assert
      expect(emits[0]).toEqual(loadedQuotes);
    });

    it('should expose a failure stream that emits an error that failed to be created', () => {
      const emits = [];
      facade.quoteLoadedFailure$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutActions.loadQuotesFailure({ error: 'error' }));

      // Assert
      expect(emits[0]).toEqual('error');
    });
  });

  describe('quoteCreated', () => {
    it('should dispatch an action containing the quote', () => {
      jest.spyOn(store, 'dispatch');
      const newQuote = { description: 'quote' } as CloseoutQuote;

      // Act
      facade.quoteCreated(newQuote);

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(CloseoutActions.quoteCreated({ quote: newQuote }));
    });

    it('should expose a success stream that emits the quote that was successfully created', () => {
      const emits = [];
      const createdQuote = { description: 'quote' } as CloseoutQuote;
      facade.quoteCreatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutActions.quoteCreatedSuccess({ quote: createdQuote }));

      // Assert
      expect(emits[0]).toEqual(createdQuote);
    });

    it('should expose a failure stream that emits an error that failed to be created', () => {
      const emits = [];
      const failedQuote = { description: 'failed-quote' } as CloseoutQuote;
      facade.quoteCreatedFailure$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutActions.quoteCreatedFailure({ quote: failedQuote }));

      // Assert
      expect(emits[0]).toEqual(failedQuote);
    });
  });

  // Subcontractors
  it('loadSubcontractors() should dispatch LoadSub', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.loadSubcontractors();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.LoadSub());
  });

  it('unloadSubcontractors() should dispatch UnloadSubcontractors', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.unloadSubcontractors();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UnloadSubcontractors());
  });

  it('saveSub() should dispatch CreateSubPayloadModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.saveSub(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.CreateSubPayloadModel(mock));
  });

  it('updateSub() should dispatch UpdateSubPayloadModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateSub(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateSubPayloadModel(mock));
  });

  it('updateQuote() should dispatch UpdateQuoteSubPayloadModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateQuote(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateQuoteSubPayloadModel(mock));
  });

  // Final pricing
  it('loadFinalPricing() should dispatch LoadFinalPricing', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.loadFinalPricing();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.LoadFinalPricing());
  });

  it('loadFinalPricingUsingLineItemData() should dispatch LoadFinalPricingUsingLineItemData', () => {
    const estimateId = 'test';
    const lineItemPayload: BreakdownsPayload = {
      wbsBreakdowns: [],
      drawingBreakdowns: [],
      systemBreakdowns: [],
      totalLabor: 0,
      totalPrice: 0,
    };
    const spy = jest.spyOn(store, 'dispatch');

    facade.loadFinalPricingUsingLineItemData(estimateId, lineItemPayload);
    expect(spy).toHaveBeenCalledWith(CloseoutActions.loadFinalPricingUsingLineItem({ estimateId, lineItemPayload }));
  });

  it('resetFinalPricing() should dispatch ResetFinalPricing', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.resetFinalPricing();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.ResetFinalPricing());
  });

  it('saveFinalPricing() should dispatch CreateFinalPricingPayloadModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.saveFinalPricing(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.CreateFinalPricingPayloadModel(mock));
  });

  it('updateTotals() should dispatch UpdateTotals', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateTotals(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateTotals(mock));
  });

  it('updateMaterial() should dispatch UpdateMaterialPricingModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateMaterial(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateMaterialPricingModel(mock));
  });

  it('updateLabor() should dispatch UpdateLaborPricingModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateLabor(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateLaborPricingModel(mock));
  });

  it('updateRentalEquipment() should dispatch UpdateRentalEquipmentPricingModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateRentalEquipment(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateRentalEquipmentPricingModel(mock));
  });

  it('updateGeneralExpense() should dispatch UpdateGeneralExpensePricingModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateGeneralExpense(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateGeneralExpensePricingModel(mock));
  });

  it('updateSubContractors() should dispatch UpdateSubContractorsPricingModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateSubContractors(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateSubContractorsPricingModel(mock));
  });

  // Breakdown
  it('loadBreakdown() should dispatch LoadBreakdown', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.loadBreakdown();
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.LoadBreakdown());
  });

  it('saveBreakdown() should dispatch CreateBreakdownPayloadModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.saveBreakdown(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.CreateBreakdownPayloadModel(mock));
  });

  it('updateGlobalFactors() should dispatch UpdateGlobalFactorsModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateGlobalFactors(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateGlobalFactorsModel(mock));
  });

  it('updateSystemBreakdowns() should dispatch UpdateSystemsBreakdownsModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateSystemBreakdowns(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateSystemsBreakdownsModel(mock));
  });

  it('updateDrawingBreakdowns() should dispatch UpdateDrawingsBreakdownsModel', () => {
    const mock = <any>{};
    const spy = jest.spyOn(store, 'dispatch');
    facade.updateDrawingBreakdowns(mock);
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.UpdateDrawingsBreakdownsModel(mock));
  });

  it('raiseApiError() should dispatch ApiErrorCloseout', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.raiseApiError('err');
    expect(spy).toHaveBeenCalledWith(new CloseoutActions.ApiErrorCloseout('err'));
  });

  /**
   * Use `CloseoutLoaded` to manually submit list for state management
   */
  it('allCloseout$ should return the loaded list; and loaded flag == true', async () => {
    let laborTotals = await facade.labor$.pipe(take(1)).toPromise();
    let isLoaded = await facade.loadedLabor$.pipe(take(1)).toPromise();

    expect(laborTotals).toBeFalsy();
    expect(isLoaded).toBe(false);

    const mock = <any>{ id: 'AAA' };
    store.dispatch(new CloseoutActions.LaborLoaded(mock));

    laborTotals = await facade.labor$.pipe(take(1)).toPromise();
    isLoaded = await facade.loadedLabor$.pipe(take(1)).toPromise();

    expect(laborTotals.id).toBe('AAA');
    expect(isLoaded).toBe(true);
  });

  it('loadTotalLaborAndTotalPriceFromLineItem should dispatch an action with the selected id to load the data', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(CloseoutFacade);

    subject.loadTotalLaborAndTotalPriceFromLineItem('test');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      CloseoutActions.loadTotalLaborAndTotalPriceFromLineItem({ selectedEstimateId: 'test' })
    );
  });

  it('loadLaborDetailFromLineItem should dispatch an action with the selected id to load the data', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(CloseoutFacade);

    subject.loadLaborDetailFromLineItem('test');

    expect(storeMock.dispatch).toHaveBeenCalledWith(new CloseoutActions.LoadLaborDetailFromLineItem('test'));
  });

  // will be fixed as part HON-10027 because the current setup of the state management in this library does not allow for such tests
  // will need to use mockstore and remove the old way of defining a testing module for root, doing this now will break existing tests.
  xdescribe('line item data selectors', () => {
    it('lineItemTotalLaborAndPrice$ should return the total labor and total price retrieved from line item service', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === closeoutQuery.getLineItemTotalLaborAndPrice) {
          return of({
            lineItemTotalLaborAndPrice: { totalPrice: 10, totalLabor: 12 },
          });
        }

        return EMPTY;
      });

      const subject = TestBed.inject(CloseoutFacade);

      const emits = [];
      subject.lineItemTotalLaborAndTotalPrice$.subscribe((result) => emits.push(result));
      expect(emits[0].totalPrice).toEqual(10);
      expect(emits[0].totalLabor).toEqual(12);
    });

    it('lineItemBreakdowns$ should return the information of lineItemBreakdowns retrieved from line item service', () => {
      const mockStore = TestBed.inject(Store);
      let lineItemBreakdowns = {
        drawingBreakdowns: [{ name: 'drawings', summaryLaborHours: 1.66 }],
        wbsBreakdowns: [{ name: 'wbs', summaryLaborHours: 1.66 }],
      };
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === closeoutQuery.getLineItemBreakdowns) {
          return of(lineItemBreakdowns);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(CloseoutFacade);

      const emits = [];
      subject.lineItemBreakdowns$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(lineItemBreakdowns);
    });
  });

  it('loadBreakdownUsingLineItemData() should dispatch loadBreakdownUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const breakdownsPayload = <any>{};
    const estimateId = '123';
    facade.loadBreakdownUsingLineItemData(breakdownsPayload, estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.loadBreakdownUsingLineItem({ data: breakdownsPayload, estimateId: estimateId })
    );
  });

  it('saveBreakdownUsingLineItemData() should dispatch createBreakdownPayloadModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const breakdownPayload = <any>{};
    const estimateId = '123';
    facade.saveBreakdownUsingLineItemData(breakdownPayload, estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.createBreakdownPayloadModelUsingLineItem({ data: breakdownPayload, estimateId: estimateId })
    );
  });

  it('saveBreakdownUsingLineItemData() should dispatch createBreakdownPayloadModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const globalFactorsPayload = <any>{};
    const estimateId = '123';
    facade.updateGlobalFactorsUsingLineItemData([globalFactorsPayload], estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateGlobalFactorsModelUsingLineItem({ data: [globalFactorsPayload], estimateId: estimateId })
    );
  });

  it('updateGlobalFactorUsingLineItemData() should dispatch updateGlobalFactorsModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const globalFactorsPayload = <any>{};
    const estimateId = '123';
    facade.updateGlobalFactorsUsingLineItemData([globalFactorsPayload], estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateGlobalFactorsModelUsingLineItem({ data: [globalFactorsPayload], estimateId: estimateId })
    );
  });

  it('updateDrawingBreakdownsUsingLineItemData() should dispatch updateDrawingsBreakdownsModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const drawingBreakdownsPayload = <any>{};
    const estimateId = '123';
    facade.updateDrawingBreakdownsUsingLineItemData([drawingBreakdownsPayload], estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateDrawingsBreakdownsModelUsingLineItem({
        data: [drawingBreakdownsPayload],
        estimateId: estimateId,
      })
    );
  });

  it('updateWbsBreakdownsUsingLineItemData() should dispatch updateWbsBreakdownsModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const breakdownPayload = <any>{};
    const estimateId = '123';
    facade.updateWbsBreakdownsUsingLineItemData([breakdownPayload], estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateWbsBreakdownsModelUsingLineItem({ data: [breakdownPayload], estimateId: estimateId })
    );
  });

  it('saveEquipmentUsingLineItemData() should dispatch createEquipmentPayloadModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const equipmentPayload = <any>{};
    const estimateId = '123';
    facade.saveEquipmentUsingLineItemData(equipmentPayload, estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.createEquipmentPayloadModelUsingLineItem({ data: equipmentPayload, estimateId: estimateId })
    );
  });

  it('saveGeneralExpenseUsingLineItemData() should dispatch createGeneralExpensePayloadModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const generalExpensePayload = <any>{};
    const estimateId = '123';
    facade.saveGeneralExpenseUsingLineItemData(generalExpensePayload, estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.createGeneralExpensePayloadModelUsingLineItem({
        data: generalExpensePayload,
        estimateId: estimateId,
      })
    );
  });

  it('updateSubUsingLineItemData() should dispatch updateSubPayloadModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const subContractorPayload = <any>{};
    const estimateId = '123';
    facade.updateSubUsingLineItemData(subContractorPayload, estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateSubPayloadModelUsingLineItem({ data: subContractorPayload, estimateId: estimateId })
    );
  });

  it('updateQuoteUsingLineItemData() should dispatch updateQuoteSubPayloadModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const subContractorPayload = <any>{};
    const estimateId = '123';
    facade.updateQuoteUsingLineItemData(subContractorPayload, estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateQuoteSubPayloadModelUsingLineItem({ data: subContractorPayload, estimateId: estimateId })
    );
  });

  it('saveLaborUsingLineItemData() should dispatch createLaborPayloadModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const laborPayload = <any>{};
    const estimateId = '123';
    facade.saveLaborUsingLineItemData(laborPayload, estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.createLaborPayloadModelUsingLineItem({ data: laborPayload, estimateId: estimateId })
    );
  });

  it('updateMaterialUsingLineItemData() should dispatch updateMaterialPricingModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const materialPayload = <any>{};
    facade.updateMaterialUsingLineItemData(materialPayload);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateMaterialPricingModelUsingLineItem({ data: materialPayload })
    );
  });

  it('updateLaborUsingLineItemData() should dispatch updateLaborPricingModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const materialPayload = <any>{};
    facade.updateLaborUsingLineItemData(materialPayload);
    expect(spy).toHaveBeenCalledWith(CloseoutActions.updateLaborPricingModelUsingLineItem({ data: materialPayload }));
  });

  it('updateRentalEquipmentUsingLineItemData() should dispatch updateRentalEquipmentPricingModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const equipmentPayload = <any>{};
    facade.updateRentalEquipmentUsingLineItemData(equipmentPayload);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateRentalEquipmentPricingModelUsingLineItem({ data: equipmentPayload })
    );
  });

  it('updateGeneralExpenseUsingLineItemData() should dispatch updateGeneralExpensePricingModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const generalExpensePayload = <any>{};
    facade.updateGeneralExpenseUsingLineItemData(generalExpensePayload);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateGeneralExpensePricingModelUsingLineItem({ data: generalExpensePayload })
    );
  });

  it('updateSubContractorsUsingLineItemData() should dispatch updateSubContractorsPricingModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const subContractorPayload = <any>{};
    facade.updateSubContractorsUsingLineItemData(subContractorPayload);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateSubContractorsPricingModelUsingLineItem({ data: subContractorPayload })
    );
  });

  it('updateTotalsUsingLineItemData() should dispatch updateTotalsUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const finalPricingPayload = <any>{};
    facade.updateTotalsUsingLineItemData(finalPricingPayload);
    expect(spy).toHaveBeenCalledWith(CloseoutActions.updateTotalsUsingLineItem({ data: finalPricingPayload }));
  });

  it('sectionStartedUsingLineItemData() should dispatch startLaborUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const finalPricingPayload = <any>{};
    const estimateId = '123';
    facade.sectionStartedUsingLineItemData(finalPricingPayload, estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.startLaborUsingLineItem({ data: finalPricingPayload, estimateId: estimateId })
    );
  });

  it('updateSubPayloadState() should dispatch updateSubPayloadState', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const contractPayload = <ContractPayloadModel>{};
    const subContractorGroup = <SubContractorGroup>{};
    const estimateId = '123';
    facade.updateSubPayloadState(contractPayload, subContractorGroup, estimateId);
    expect(spy).toHaveBeenCalledWith(
      CloseoutActions.updateSubPayloadState({
        contractPayload: contractPayload,
        subContractorGroup: subContractorGroup,
        estimateId: estimateId,
      })
    );
  });

  it('saveSubUsingLineItemData() should dispatch saveSubPayloadModelUsingLineItem', () => {
    const spy = jest.spyOn(store, 'dispatch');
    const contractPayloadModel = <any>{};
    facade.saveSubUsingLineItemData(contractPayloadModel);
    expect(spy).toHaveBeenCalledWith(CloseoutActions.saveSubPayloadModelUsingLineItem({ data: contractPayloadModel }));
  });
});
