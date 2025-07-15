import * as CloseoutActions from './closeout.actions';
import { BehaviorSubject, map } from 'rxjs';
import { CloseoutPartialState, LaborSection } from './closeout.reducer';
import { Injectable, signal } from '@angular/core';
import { closeoutQuery } from './closeout.selectors';
import { select, Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import {
  Breakdown,
  BreakdownPayloadModel,
  BreakdownsPayload,
  CloseoutQuote,
  ContractPayloadModel,
  EquipmentPayloadModel,
  FinalPricingPayloadModel,
  GeneralExpensePayloadModel,
  GeneralExpensePricingModel,
  GlobalFactors,
  LaborPayloadModel,
  LaborPricingModel,
  MaterialPricingModel,
  RentalEquipmentPricingModel,
  SubContractor,
  SubContractorGroup,
  SubContractorsPricingModel,
} from '../models';
import { CloseoutService } from '../services/closeout.service';

@Injectable({
  providedIn: 'root',
})
export class CloseoutFacade {
  loadedLabor$ = this.store.pipe(select(closeoutQuery.getLoadedLabor));
  labor$ = this.store.pipe(select(closeoutQuery.getLabor));
  crewRateList$ = this.store.pipe(select(closeoutQuery.getCrewRateList));

  loadedEquipment$ = this.store.pipe(select(closeoutQuery.getLoadedEquipment));
  equipment$ = this.store.pipe(select(closeoutQuery.getEquipment));
  equipmentList$ = this.store.pipe(select(closeoutQuery.getEquipmentList));

  loadedGeneralExpense$ = this.store.pipe(select(closeoutQuery.getLoadedGeneralExpense));
  generalExpense$ = this.store.pipe(select(closeoutQuery.getGeneralExpense));
  generalExpenseList$ = this.store.pipe(select(closeoutQuery.getGeneralExpenseList));

  savingSub$ = this.store.pipe(select(closeoutQuery.getSavingSub));
  loadedSub$ = this.store.pipe(select(closeoutQuery.getLoadedSub));
  sub$ = this.store.pipe(select(closeoutQuery.getSub));
  subGroups$ = this.store.pipe(select(closeoutQuery.getSubGroup));

  loadedFinalPricing = signal(this.store.pipe(select(closeoutQuery.getLoadedFinalPricing)));
  finalPricing$ = this.store.pipe(select(closeoutQuery.getFinalPricing));

  materialPricing$ = this.store.pipe(select(closeoutQuery.getMaterialPricing));
  laborPricing$ = this.store.pipe(select(closeoutQuery.getLaborPricing));
  rentalEquipmentPricing$ = this.store.pipe(select(closeoutQuery.getRentalEquipmentPricing));
  generalExpensePricing$ = this.store.pipe(select(closeoutQuery.getGeneralExpensePricing));
  subContractorPricing$ = this.store.pipe(select(closeoutQuery.getSubcontractorPricing));

  loadedBreakdown$ = this.store.pipe(select(closeoutQuery.getLoadedBreakdown));
  breakdown$ = this.store.pipe(select(closeoutQuery.getBreakdown));
  globalFactor$ = this.store.pipe(select(closeoutQuery.getGlobalFactor));
  systemBreakdownList$ = this.store.pipe(select(closeoutQuery.getSystemBreakdownList));
  drawingBreakdownList$ = this.store.pipe(select(closeoutQuery.getDrawingBreakdownList));

  lineItemBreakdowns$ = this.store.select(closeoutQuery.getLineItemBreakdowns);
  lineItemTotalLaborAndTotalPrice$ = this.store.select(closeoutQuery.getLineItemTotalLaborAndPrice);

  closeoutState$ = this.store.pipe(select(closeoutQuery.getCloseoutState));
  isBusy$ = this.store.select(closeoutQuery.getStatus);

  quoteCreatedSuccess$ = this.actions$.pipe(
    ofType(CloseoutActions.quoteCreatedSuccess),
    map((action) => action.quote)
  );

  quoteCreatedFailure$ = this.actions$.pipe(
    ofType(CloseoutActions.quoteCreatedFailure),
    map((action) => action.quote)
  );

  quoteLoadedSuccess$ = this.actions$.pipe(
    ofType(CloseoutActions.loadQuotesSuccess),
    map((action) => action.quotes)
  );

  quoteLoadedFailure$ = this.actions$.pipe(
    ofType(CloseoutActions.loadQuotesFailure),
    map((action) => action.error)
  );

  quoteUpdatedSuccess$ = this.actions$.pipe(
    ofType(CloseoutActions.updateQuoteMarkupSuccess),
    map((action) => action)
  );

  constructor(
    private actions$: Actions,
    private store: Store<CloseoutPartialState>,
    private closeoutService: CloseoutService
  ) {}

  private showLaborLanding: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onShowLaborLanding = this.showLaborLanding.asObservable();

  private showDirectLaborTotals: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onShowDirectLaborTotals = this.showDirectLaborTotals.asObservable();

  private showDefineBreakdownDDL: BehaviorSubject<boolean> = new BehaviorSubject(false);
  onshowDefineBreakdownDDL = this.showDefineBreakdownDDL.asObservable();

  // Used to "route" from grandchild component (eg, mep-finallabordetail), can click link with payload for showPanel() in grandparent closeout component
  private closeoutNavModel: BehaviorSubject<any> = new BehaviorSubject({ startTab: 'labor', subSection: null });
  closeoutNavModel$ = this.closeoutNavModel.asObservable();

  LaborLandingShow(isLaborLanding: boolean) {
    this.showLaborLanding.next(isLaborLanding);
  }

  DirectLaborTotalsShow(showTotals: boolean) {
    this.showDirectLaborTotals.next(showTotals);
  }

  BreakdownDefineDDLShow(showDDL: boolean) {
    this.showDefineBreakdownDDL.next(showDDL);
  }

  sectionStarted(section: LaborSection) {
    this.store.dispatch(new CloseoutActions.StartLabor(section));
  }

  //BEGIN LABOR
  loadLabor() {
    this.store.dispatch(new CloseoutActions.LoadLabor());
  }

  loadTotalLabor() {
    this.store.dispatch(new CloseoutActions.LoadTotalLabor());
  }

  loadTotalLaborUsingLineItemData(eliPayload: BreakdownsPayload) {
    this.store.dispatch(new CloseoutActions.LoadTotalLaborUsingLineItemData(eliPayload));
  }

  saveLabor(laborPayloadModel: LaborPayloadModel) {
    this.store.dispatch(new CloseoutActions.CreateLaborPayloadModel(laborPayloadModel));
  }
  //END LABOR

  //BEGIN EQUIPMENT
  loadEquipment() {
    this.store.dispatch(new CloseoutActions.LoadEquipment());
  }

  equipmentLoadErrorDispatch(error: string) {
    this.store.dispatch(new CloseoutActions.EquipmentLoadError(error));
  }

  saveEquipment(equipmentPayloadModel: EquipmentPayloadModel) {
    this.store.dispatch(new CloseoutActions.CreateEquipmentPayloadModel(equipmentPayloadModel));
  }

  unloadEquipment() {
    this.store.dispatch(new CloseoutActions.UnloadEquipment());
  }
  //END EQUIPMENT

  //BEGIN GENERAL EXPENSE
  loadGeneralExpense() {
    this.store.dispatch(new CloseoutActions.LoadGeneralExpense());
  }

  saveGeneralExpense(generalExpensePayloadModel: GeneralExpensePayloadModel) {
    this.store.dispatch(new CloseoutActions.CreateGeneralExpensePayloadModel(generalExpensePayloadModel));
  }

  unloadGeneralExpense() {
    this.store.dispatch(new CloseoutActions.UnloadGeneralExpense());
  }

  //END GENERAL EXPENSE

  //BEGIN SUBCONTRACTORS
  loadSubcontractors() {
    this.store.dispatch(new CloseoutActions.LoadSub());
  }

  unloadSubcontractors() {
    this.store.dispatch(new CloseoutActions.UnloadSubcontractors());
  }

  saveSub(subPayloadModel: ContractPayloadModel) {
    this.store.dispatch(new CloseoutActions.CreateSubPayloadModel(subPayloadModel));
  }

  updateSub(data: SubContractorGroup) {
    this.store.dispatch(new CloseoutActions.UpdateSubPayloadModel(data));
  }

  updateQuote(subContractor: SubContractor) {
    this.store.dispatch(new CloseoutActions.UpdateQuoteSubPayloadModel(subContractor));
  }
  //END SUBCONTRACTORS

  //BEGIN QUOTES
  loadQuotes(estimateId: string) {
    this.store.dispatch(CloseoutActions.loadQuotes({ estimateId: estimateId }));
  }

  quoteCreated(quote: CloseoutQuote) {
    this.store.dispatch(CloseoutActions.quoteCreated({ quote: quote }));
  }

  updateQuoteMarkup(quoteId: string, markup: number) {
    this.store.dispatch(CloseoutActions.updateQuoteMarkup({ quoteId, markup }));
    this.closeoutService.updateQuoteMarkup(quoteId, markup)
      .subscribe({
        next: (response) => {
          // Handle successful response
          console.log('Quote markup updated successfully:', response);
        },
        error: (error) => {
          // Handle error response
          console.log(error);
        }
      });
  }
  //END QUOTES

  //BEGIN FINAL PRICING
  loadFinalPricing() {
    this.store.dispatch(new CloseoutActions.LoadFinalPricing());
  }

  loadFinalPricingUsingLineItemData(estimateId: string, eliPayload: BreakdownsPayload) {
    this.store.dispatch(CloseoutActions.loadFinalPricingUsingLineItem({ estimateId, lineItemPayload: eliPayload }));
  }

  resetFinalPricing() {
    this.store.dispatch(new CloseoutActions.ResetFinalPricing());
  }

  updateTotals(data: FinalPricingPayloadModel) {
    this.store.dispatch(new CloseoutActions.UpdateTotals(data));
  }

  saveFinalPricing(finalPricingPayloadModel: FinalPricingPayloadModel) {
    this.store.dispatch(new CloseoutActions.CreateFinalPricingPayloadModel(finalPricingPayloadModel));
  }

  updateMaterial(data: MaterialPricingModel) {
    this.store.dispatch(new CloseoutActions.UpdateMaterialPricingModel(data));
  }

  updateLabor(data: LaborPricingModel) {
    this.store.dispatch(new CloseoutActions.UpdateLaborPricingModel(data));
  }

  updateRentalEquipment(data: RentalEquipmentPricingModel) {
    this.store.dispatch(new CloseoutActions.UpdateRentalEquipmentPricingModel(data));
  }

  updateGeneralExpense(data: GeneralExpensePricingModel) {
    this.store.dispatch(new CloseoutActions.UpdateGeneralExpensePricingModel(data));
  }

  updateSubContractors(data: SubContractorsPricingModel) {
    this.store.dispatch(new CloseoutActions.UpdateSubContractorsPricingModel(data));
  }
  //END FINAL PRICING

  //BEGIN BREAKDOWN
  loadBreakdown() {
    this.store.dispatch(new CloseoutActions.LoadBreakdown());
  }

  saveBreakdown(breakdownPayloadModel: BreakdownPayloadModel) {
    this.store.dispatch(new CloseoutActions.CreateBreakdownPayloadModel(breakdownPayloadModel));
  }

  updateGlobalFactors(data: GlobalFactors[]) {
    this.store.dispatch(new CloseoutActions.UpdateGlobalFactorsModel(data));
  }

  updateSystemBreakdowns(data: Breakdown[]) {
    this.store.dispatch(new CloseoutActions.UpdateSystemsBreakdownsModel(data));
  }

  updateDrawingBreakdowns(data: Breakdown[]) {
    this.store.dispatch(new CloseoutActions.UpdateDrawingsBreakdownsModel(data));
  }

  //END BREAKDOWN

  //BEGIN CLOSEOUT USING LINE ITEM
  loadTotalLaborAndTotalPriceFromLineItem(selectedEstimateId: string) {
    this.store.dispatch(CloseoutActions.loadTotalLaborAndTotalPriceFromLineItem({ selectedEstimateId }));
  }

  loadLaborDetailFromLineItem(selectedEstimateId: string) {
    this.store.dispatch(new CloseoutActions.LoadLaborDetailFromLineItem(selectedEstimateId));
  }

  loadBreakdownUsingLineItemData(breakdownsPayload: BreakdownsPayload, estimateId: string) {
    this.store.dispatch(CloseoutActions.loadBreakdownUsingLineItem({ data: breakdownsPayload, estimateId }));
  }

  saveBreakdownUsingLineItemData(breakdownPayloadModel: BreakdownPayloadModel, estimateId: string) {
    this.store.dispatch(
      CloseoutActions.createBreakdownPayloadModelUsingLineItem({ data: breakdownPayloadModel, estimateId })
    );
  }

  updateGlobalFactorsUsingLineItemData(data: GlobalFactors[], estimateId: string) {
    this.store.dispatch(CloseoutActions.updateGlobalFactorsModelUsingLineItem({ data, estimateId }));
  }

  updateDrawingBreakdownsUsingLineItemData(data: Breakdown[], estimateId: string) {
    this.store.dispatch(CloseoutActions.updateDrawingsBreakdownsModelUsingLineItem({ data, estimateId }));
  }

  updateWbsBreakdownsUsingLineItemData(data: Breakdown[], estimateId: string) {
    this.store.dispatch(CloseoutActions.updateWbsBreakdownsModelUsingLineItem({ data, estimateId }));
  }

  saveEquipmentUsingLineItemData(equipmentPayloadModel: EquipmentPayloadModel, estimateId: string) {
    this.store.dispatch(
      CloseoutActions.createEquipmentPayloadModelUsingLineItem({ data: equipmentPayloadModel, estimateId })
    );
  }

  saveGeneralExpenseUsingLineItemData(generalExpensePayloadModel: GeneralExpensePayloadModel, estimateId: string) {
    this.store.dispatch(
      CloseoutActions.createGeneralExpensePayloadModelUsingLineItem({ data: generalExpensePayloadModel, estimateId })
    );
  }

  saveSubUsingLineItemData(data: ContractPayloadModel) {
    this.store.dispatch(CloseoutActions.saveSubPayloadModelUsingLineItem({ data }));
  }

  updateSubUsingLineItemData(data: SubContractorGroup, estimateId: string) {
    this.store.dispatch(CloseoutActions.updateSubPayloadModelUsingLineItem({ data, estimateId }));
  }

  updateQuoteUsingLineItemData(subContractor: SubContractor, estimateId: string) {
    this.store.dispatch(CloseoutActions.updateQuoteSubPayloadModelUsingLineItem({ data: subContractor, estimateId }));
  }

  saveLaborUsingLineItemData(laborPayloadModel: LaborPayloadModel, estimateId: string) {
    this.store.dispatch(CloseoutActions.createLaborPayloadModelUsingLineItem({ data: laborPayloadModel, estimateId }));
  }

  updateMaterialUsingLineItemData(data: MaterialPricingModel) {
    this.store.dispatch(CloseoutActions.updateMaterialPricingModelUsingLineItem({ data }));
  }

  updateLaborUsingLineItemData(data: LaborPricingModel) {
    this.store.dispatch(CloseoutActions.updateLaborPricingModelUsingLineItem({ data }));
  }

  updateRentalEquipmentUsingLineItemData(data: RentalEquipmentPricingModel) {
    this.store.dispatch(CloseoutActions.updateRentalEquipmentPricingModelUsingLineItem({ data }));
  }

  updateGeneralExpenseUsingLineItemData(data: GeneralExpensePricingModel) {
    this.store.dispatch(CloseoutActions.updateGeneralExpensePricingModelUsingLineItem({ data }));
  }

  updateSubContractorsUsingLineItemData(data: SubContractorsPricingModel) {
    this.store.dispatch(CloseoutActions.updateSubContractorsPricingModelUsingLineItem({ data }));
  }

  updateTotalsUsingLineItemData(data: FinalPricingPayloadModel) {
    this.store.dispatch(CloseoutActions.updateTotalsUsingLineItem({ data }));
  }

  sectionStartedUsingLineItemData(section: LaborSection, estimateId: string) {
    this.store.dispatch(CloseoutActions.startLaborUsingLineItem({ data: section, estimateId }));
  }
  //END CLOSEOUT USING LINE ITEM

  //used by all closeout effects when api call fails
  raiseApiError(errorMessage: any) {
    this.store.dispatch(new CloseoutActions.ApiErrorCloseout(errorMessage));
  }

  setCloseoutNavModel(closeoutNavModel: {}) {
    this.closeoutNavModel.next(closeoutNavModel);
  }

  updateSubPayloadState(
    contractPayload: ContractPayloadModel,
    subContractorGroup: SubContractorGroup,
    estimateId: string
  ) {
    this.store.dispatch(CloseoutActions.updateSubPayloadState({ contractPayload, subContractorGroup, estimateId }));
  }
}
