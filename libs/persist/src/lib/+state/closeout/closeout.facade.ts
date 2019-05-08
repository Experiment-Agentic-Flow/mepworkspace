import { GeneralExpensePayloadModel } from './models/generalExpense';
import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CloseoutPartialState, LaborSection } from './closeout.reducer';
import { closeoutQuery } from './closeout.selectors';
import { LoadEquipment, LoadFinalPricing, CreateEquipmentPayloadModel, LoadGeneralExpense, CreateGeneralExpensePayloadModel, 
  LoadLabor, CreateLaborPayloadModel, LoadSub, CreateSubPayloadModel, UpdateSubPayloadModel, UpdateQuoteSubPayloadModel, 
  CreateFinalPricingPayloadModel, UpdateMaterialPricingModel, UpdateLaborPricingModel, UpdateRentalEquipmentPricingModel, 
  UpdateGeneralExpensePricingModel, 
  UpdateSubContractorsPricingModel,
  StartLabor} from './closeout.actions';
import { EquipmentPayloadModel } from './models/equipment';
import { LaborPayloadModel } from './models/labor';
import { BehaviorSubject } from 'rxjs';
import { ContractPayloadModel, SubContractorGroup, SubContractor } from './models/subContractors'
import { FinalPricingPayloadModel, MaterialPricingModel, LaborPricingModel, RentalEquipmentPricingModel, GeneralExpensePricingModel, SubContractorsPricingModel } from './models/finalPricing';

@Injectable({
  providedIn: 'root'
})
export class CloseoutFacade {
  loadedLabor$ = this.store.pipe(select(closeoutQuery.getLoadedLabor));
  labor$ = this.store.pipe(select(closeoutQuery.getLabor));
  crewRateList$ = this.store.pipe(select(closeoutQuery.getCrewRateList));
  //selectedLaborTotal$ = this.store.pipe(select(closeoutQuery.getSelectedLaborTotal));

  loadedEquipment$ = this.store.pipe(select(closeoutQuery.getLoadedEquipment));
  equipment$ = this.store.pipe(select(closeoutQuery.getEquipment));
  equipmentList$ = this.store.pipe(select(closeoutQuery.getEquipmentList));

  loadedGeneralExpense$ = this.store.pipe(select(closeoutQuery.getLoadedGeneralExpense));
  generalExpense$ = this.store.pipe(select(closeoutQuery.getGeneralExpense));
  generalExpenseList$ = this.store.pipe(select(closeoutQuery.getGeneralExpenseList));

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

  constructor(private store: Store<CloseoutPartialState>) { }

  private showLaborLanding:  BehaviorSubject<boolean> = new BehaviorSubject(false);
  onShowLaborLanding = this.showLaborLanding.asObservable();

  private showDirectLaborTotals:  BehaviorSubject<boolean> = new BehaviorSubject(false);
  onShowDirectLaborTotals = this.showDirectLaborTotals.asObservable();

  LaborLandingShow(isLaborLanding: boolean){
    this.showLaborLanding.next(isLaborLanding);
  }

  DirectLaborTotalsShow(showTotals: boolean){
    this.showDirectLaborTotals.next(showTotals);
  }

  sectionStarted(section: LaborSection) {
    this.store.dispatch(new StartLabor(section));
  }

  //BEGIN LABOR
  loadLabor() {
    this.store.dispatch(new LoadLabor());
  }

  saveLabor(laborPayloadModel: LaborPayloadModel) {
    this.store.dispatch(new CreateLaborPayloadModel(laborPayloadModel));
  }
  //END LABOR

  //BEGIN EQUIPMENT
  loadEquipment() {
    this.store.dispatch(new LoadEquipment());
  }

  saveEquipment(equipmentPayloadModel: EquipmentPayloadModel) {
    this.store.dispatch(new CreateEquipmentPayloadModel(equipmentPayloadModel));
  }
  //END EQUIPMENT

  //BEGIN GENERAL EXPENSE
  loadGeneralExpense() {
    this.store.dispatch(new LoadGeneralExpense());
  }

  saveGeneralExpense(generalExpensePayloadModel: GeneralExpensePayloadModel) {
    this.store.dispatch(new CreateGeneralExpensePayloadModel(generalExpensePayloadModel));
  }

  //END GENERAL EXPENSE

 

  //BEGIN SUBCONTRACTORS
  loadSub() {
    this.store.dispatch(new LoadSub());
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
}
