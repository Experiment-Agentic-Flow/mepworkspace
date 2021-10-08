import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CloseoutPartialState, LaborSection } from './closeout.reducer';
import { closeoutQuery } from './closeout.selectors';
import { LoadEquipment, LoadFinalPricing, CreateEquipmentPayloadModel, LoadGeneralExpense, CreateGeneralExpensePayloadModel,
  LoadLabor, CreateLaborPayloadModel, LoadSub, CreateSubPayloadModel, UpdateSubPayloadModel, UpdateQuoteSubPayloadModel,
  CreateFinalPricingPayloadModel, UpdateMaterialPricingModel, UpdateLaborPricingModel, UpdateRentalEquipmentPricingModel,
  UpdateGeneralExpensePricingModel,
  StartLabor,
  UpdateSubContractorsPricingModel,
  LoadBreakdown,
  CreateBreakdownPayloadModel,
  UpdateSystemsBreakdownsModel,
  UpdateGlobalFactorsModel,
  UpdateDrawingsBreakdownsModel,
  EquipmentLoadError,
  ApiErrorCloseout,
  UpdateTotals,
  LoadTotalLabor,
  ResetFinalPricing,
  UpdateWbsBreakdownsModel,
  LoadTotalLaborUsingLineItemData,
  LoadTotalLaborFromLineItem,
  LoadLaborDetailFromLineItem,
  LoadTotalPriceFromLineItem,
  LoadFinalPricingUsingLineItemData,
  UnloadGeneralExpense,
  UnloadEquipment,
  UnloadSubcontractors,
  LoadBreakdownUsingLineItemData,
  CreateBreakdownPayloadModelUsingLineItemData,
  UpdateGlobalFactorsModelUsingLineItemData,
  UpdateSystemsBreakdownsModelUsingLineItemData,
  UpdateDrawingsBreakdownsModelUsingLineItemData,
  UpdateWbsBreakdownsModelUsingLineItemData,
  CreateEquipmentPayloadModelUsingLineItemData,
  CreateGeneralExpensePayloadModelUsingLineItemData,
  UpdateSubPayloadModelUsingLineItemData,
  UpdateQuoteSubPayloadModelUsingLineItemData,
  CreateLaborPayloadModelUsingLineItemData,
  UpdateMaterialPricingModelUsingLineItemData,
  UpdateLaborPricingModelUsingLineItemData,
  UpdateRentalEquipmentPricingModelUsingLineItemData,
  UpdateGeneralExpensePricingModelUsingLineItemData,
  UpdateSubContractorsPricingModelUsingLineItemData,
  UpdateTotalsUsingLineItemData
  } from './closeout.actions';
import { BehaviorSubject } from 'rxjs';
import { LaborPayloadModel, EquipmentPayloadModel, GeneralExpensePayloadModel, ContractPayloadModel,
  SubContractorGroup, SubContractor, FinalPricingPayloadModel, MaterialPricingModel, LaborPricingModel,
  RentalEquipmentPricingModel, GeneralExpensePricingModel, SubContractorsPricingModel, Breakdown,
  BreakdownPayloadModel, GlobalFactors, BreakdownsPayload } from  '../models';

@Injectable({
  providedIn: 'root'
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

  loadedFinalPricing$ = this.store.pipe(select(closeoutQuery.getLoadedFinalPricing));
  finalPricing$ = this.store.pipe(select(closeoutQuery.getFinalPricing));

  materialPricing$ =  this.store.pipe(select(closeoutQuery.getMaterialPricing));
  laborPricing$ = this.store.pipe(select(closeoutQuery.getLaborPricing));
  rentalEquipmentPricing$ = this.store.pipe(select(closeoutQuery.getRentalEquipmentPricing));
  generalExpensePricing$ = this.store.pipe(select(closeoutQuery.getGeneralExpensePricing));
  subContractorPricing$ = this.store.pipe(select(closeoutQuery.getSubcontractorPricing));

  loadedBreakdown$ = this.store.pipe(select(closeoutQuery.getLoadedBreakdown));
  breakdown$ = this.store.pipe(select(closeoutQuery.getBreakdown));
  globalFactor$ = this.store.pipe(select(closeoutQuery.getGlobalFactor));
  systemBreakdownList$ = this.store.pipe(select(closeoutQuery.getSystemBreakdownList));
  drawingBreakdownList$ = this.store.pipe(select(closeoutQuery.getDrawingBreakdownList));

  lineItemTotalLabor$ = this.store.select(closeoutQuery.getLineItemTotalLabor);
  lineItemTotalPrice$ = this.store.select(closeoutQuery.getLineItemTotalPrice);
  lineItemDrawingBreakdowns$ = this.store.select(closeoutQuery.getLineItemDrawingBreakdowns);
  lineItemWbsBreakdowns$ = this.store.select(closeoutQuery.getLineItemWbsBreakdowns);

  closeoutState$ = this.store.pipe(select(closeoutQuery.getCloseoutState));
  isBusy$ = this.store.select(closeoutQuery.getStatus);

  constructor(private store: Store<CloseoutPartialState>) {}

  private showLaborLanding:  BehaviorSubject<boolean> = new BehaviorSubject(false);
  onShowLaborLanding = this.showLaborLanding.asObservable();

  private showDirectLaborTotals:  BehaviorSubject<boolean> = new BehaviorSubject(false);
  onShowDirectLaborTotals = this.showDirectLaborTotals.asObservable();

  private showDefineBreakdownDDL:  BehaviorSubject<boolean> = new BehaviorSubject(false);
  onshowDefineBreakdownDDL = this.showDefineBreakdownDDL.asObservable();

  // Used to "route" from grandchild component (eg, mep-finallabordetail), can click link with payload for showPanel() in grandparent closeout component
  private closeoutNavModel: BehaviorSubject<any> = new BehaviorSubject({ startTab: 'labor', subSection: null });
  closeoutNavModel$ = this.closeoutNavModel.asObservable();

  LaborLandingShow(isLaborLanding: boolean){
    this.showLaborLanding.next(isLaborLanding);
  }

  DirectLaborTotalsShow(showTotals: boolean){
    this.showDirectLaborTotals.next(showTotals);
  }

  BreakdownDefineDDLShow(showDDL: boolean){
   this.showDefineBreakdownDDL.next(showDDL);
  }

  sectionStarted(section: LaborSection) {
    this.store.dispatch(new StartLabor(section));
  }

  //BEGIN LABOR
  loadLabor() {
    this.store.dispatch(new LoadLabor());
  }

  loadTotalLabor() {
    this.store.dispatch(new LoadTotalLabor());
  }

  loadTotalLaborUsingLineItemData(eliPayload: BreakdownsPayload) {
    this.store.dispatch( new LoadTotalLaborUsingLineItemData(eliPayload));
  }

  saveLabor(laborPayloadModel: LaborPayloadModel) {
    this.store.dispatch(new CreateLaborPayloadModel(laborPayloadModel));
  }
  //END LABOR

  //BEGIN EQUIPMENT
  loadEquipment() {
    this.store.dispatch(new LoadEquipment());
  }

  equipmentLoadErrorDispatch(error: string){
    this.store.dispatch(new EquipmentLoadError(error));
  }

  saveEquipment(equipmentPayloadModel: EquipmentPayloadModel) {
    this.store.dispatch(new CreateEquipmentPayloadModel(equipmentPayloadModel));
  }

  unloadEquipment() {
    this.store.dispatch(new UnloadEquipment());
  }
  //END EQUIPMENT

  //BEGIN GENERAL EXPENSE
  loadGeneralExpense() {
    this.store.dispatch(new LoadGeneralExpense());
  }

  saveGeneralExpense(generalExpensePayloadModel: GeneralExpensePayloadModel) {
    this.store.dispatch(new CreateGeneralExpensePayloadModel(generalExpensePayloadModel));
  }

  unloadGeneralExpense() {
    this.store.dispatch(new UnloadGeneralExpense())
  }

  //END GENERAL EXPENSE



  //BEGIN SUBCONTRACTORS
  loadSubcontractors() {
    this.store.dispatch(new LoadSub());
  }

  unloadSubcontractors() {
    this.store.dispatch(new UnloadSubcontractors());
  }

  saveSub(subPayloadModel: ContractPayloadModel) {
    this.store.dispatch(new CreateSubPayloadModel(subPayloadModel));
  }

  updateSub(data: SubContractorGroup) {
    this.store.dispatch(new UpdateSubPayloadModel(data));
  }

  updateQuote(subContractor: SubContractor) {
    this.store.dispatch(new UpdateQuoteSubPayloadModel(subContractor));
  }
  //END SUBCONTRACTORS


  //BEGIN FINAL PRICING
  loadFinalPricing() {
    this.store.dispatch(new LoadFinalPricing());
  }

  loadFinalPricingUsingLineItemData(selectedEstimateId: string, eliPayload: BreakdownsPayload) {
    this.store.dispatch( new LoadFinalPricingUsingLineItemData({selectedEstimateId, lineItemPayload: eliPayload}));
  }

  resetFinalPricing() {
    this.store.dispatch(new ResetFinalPricing());
  }

  updateTotals(data: FinalPricingPayloadModel) {
    this.store.dispatch(new UpdateTotals(data));
  }

  saveFinalPricing(finalPricingPayloadModel: FinalPricingPayloadModel) {
    this.store.dispatch(new CreateFinalPricingPayloadModel(finalPricingPayloadModel));
  }

  updateMaterial(data: MaterialPricingModel) {
    this.store.dispatch(new UpdateMaterialPricingModel(data));
  }

  updateLabor(data: LaborPricingModel) {
    this.store.dispatch(new UpdateLaborPricingModel(data));
  }

  updateRentalEquipment(data: RentalEquipmentPricingModel){
    this.store.dispatch(new UpdateRentalEquipmentPricingModel(data));
  }

  updateGeneralExpense(data: GeneralExpensePricingModel){
    this.store.dispatch(new UpdateGeneralExpensePricingModel(data));
  }

  updateSubContractors(data: SubContractorsPricingModel){
    this.store.dispatch(new UpdateSubContractorsPricingModel(data));
  }
  //END FINAL PRICING

  //BEGIN BREAKDOWN
  loadBreakdown() {
    this.store.dispatch(new LoadBreakdown());
  }

  saveBreakdown(breakdownPayloadModel: BreakdownPayloadModel) {
    this.store.dispatch(new CreateBreakdownPayloadModel(breakdownPayloadModel));
  }

  updateGlobalFactors(data: GlobalFactors[]) {
    this.store.dispatch(new UpdateGlobalFactorsModel(data));
  }

  updateSystemBreakdowns(data: Breakdown[]) {
    this.store.dispatch(new UpdateSystemsBreakdownsModel(data));
  }

  updateDrawingBreakdowns(data: Breakdown[]) {
    this.store.dispatch(new UpdateDrawingsBreakdownsModel(data));
  }

  updateWbsBreakdowns(data: Breakdown[]) {
    this.store.dispatch(new UpdateWbsBreakdownsModel(data));
  }
  //END BREAKDOWN

  //BEGIN CLOSEOUT USING LINE ITEM
  loadTotalLaborFromLineItem(selectedEstimateId: string) {
    this.store.dispatch(new LoadTotalLaborFromLineItem(selectedEstimateId));
  }

  loadLaborDetailFromLineItem(selectedEstimateId: string) {
    this.store.dispatch(new LoadLaborDetailFromLineItem(selectedEstimateId));
  }

  loadTotalPriceFromLineItem(selectedEstimateId: string) {
    this.store.dispatch(new LoadTotalPriceFromLineItem(selectedEstimateId));
  }

  loadBreakdownUsingLineItemData(breakdownsPayload: BreakdownsPayload) {
    this.store.dispatch(new LoadBreakdownUsingLineItemData(breakdownsPayload));
  }

  saveBreakdownUsingLineItemData(breakdownPayloadModel: BreakdownPayloadModel) {
    this.store.dispatch(new CreateBreakdownPayloadModelUsingLineItemData(breakdownPayloadModel));
  }

  updateGlobalFactorsUsingLineItemData(data: GlobalFactors[]) {
    this.store.dispatch(new UpdateGlobalFactorsModelUsingLineItemData(data));
  }

  updateSystemBreakdownsUsingLineItemData(data: Breakdown[]) {
    this.store.dispatch(new UpdateSystemsBreakdownsModelUsingLineItemData(data));
  }

  updateDrawingBreakdownsUsingLineItemData(data: Breakdown[]) {
    this.store.dispatch(new UpdateDrawingsBreakdownsModelUsingLineItemData(data));
  }

  updateWbsBreakdownsUsingLineItemData(data: Breakdown[]) {
    this.store.dispatch(new UpdateWbsBreakdownsModelUsingLineItemData(data));
  }

  saveEquipmentUsingLineItemData(equipmentPayloadModel: EquipmentPayloadModel) {
    this.store.dispatch(new CreateEquipmentPayloadModelUsingLineItemData(equipmentPayloadModel));
  }

  saveGeneralExpenseUsingLineItemData(generalExpensePayloadModel: GeneralExpensePayloadModel) {
    this.store.dispatch(new CreateGeneralExpensePayloadModelUsingLineItemData(generalExpensePayloadModel));
  }

  updateSubUsingLineItemData(data: SubContractorGroup) {
    this.store.dispatch(new UpdateSubPayloadModelUsingLineItemData(data));
  }

  updateQuoteUsingLineItemData(subContractor: SubContractor) {
    this.store.dispatch(new UpdateQuoteSubPayloadModelUsingLineItemData(subContractor));
  }

  saveLaborUsingLineItemData(laborPayloadModel: LaborPayloadModel) {
    this.store.dispatch(new CreateLaborPayloadModelUsingLineItemData(laborPayloadModel));
  }

  updateMaterialUsingLineItemData(data: MaterialPricingModel) {
    this.store.dispatch(new UpdateMaterialPricingModelUsingLineItemData(data));
  }

  updateLaborUsingLineItemData(data: LaborPricingModel) {
    this.store.dispatch(new UpdateLaborPricingModelUsingLineItemData(data));
  }

  updateRentalEquipmentUsingLineItemData(data: RentalEquipmentPricingModel){
    this.store.dispatch(new UpdateRentalEquipmentPricingModelUsingLineItemData(data));
  }

  updateGeneralExpenseUsingLineItemData(data: GeneralExpensePricingModel){
    this.store.dispatch(new UpdateGeneralExpensePricingModelUsingLineItemData(data));
  }

  updateSubContractorsUsingLineItemData(data: SubContractorsPricingModel){
    this.store.dispatch(new UpdateSubContractorsPricingModelUsingLineItemData(data));
  }

  updateTotalsUsingLineItemData(data: FinalPricingPayloadModel) {
    this.store.dispatch(new UpdateTotalsUsingLineItemData(data));
  }
  //END CLOSEOUT USING LINE ITEM

  //used by all closeout effects when api call fails
  raiseApiError(errorMessage: any){
    this.store.dispatch(new ApiErrorCloseout(errorMessage));
  }

  setCloseoutNavModel(closeoutNavModel: {}) {
    this.closeoutNavModel.next(closeoutNavModel);
  }

}
