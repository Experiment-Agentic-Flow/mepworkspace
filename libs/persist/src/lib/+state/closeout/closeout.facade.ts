import { GeneralExpensePayloadModel } from './models/generalExpense';
import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CloseoutPartialState } from './closeout.reducer';
import { closeoutQuery } from './closeout.selectors';
import { LoadAllLaborTotals, LoadEquipment, LoadFinalPricing, LoadSubContractors, CreateEquipmentPayloadModel, LoadGeneralExpense, CreateGeneralExpensePayloadModel } from './closeout.actions';
import { EquipmentPayloadModel } from './models/equipment';

@Injectable({
  providedIn: 'root'
})
export class CloseoutFacade {
  loadedLaborTotals$ = this.store.pipe(select(closeoutQuery.getLoadedLaborTotals));
  allLaborTotals$ = this.store.pipe(select(closeoutQuery.getAllLaborTotals));

  selectedLaborTotal$ = this.store.pipe(select(closeoutQuery.getSelectedLaborTotal));

  loadedEquipment$ = this.store.pipe(select(closeoutQuery.getLoadedEquipment));
  equipment$ = this.store.pipe(select(closeoutQuery.getEquipment));
  equipmentList$ = this.store.pipe(select(closeoutQuery.getEquipmentList));

  loadedGeneralExpense$ = this.store.pipe(select(closeoutQuery.getLoadedGeneralExpense));
  generalExpense$ = this.store.pipe(select(closeoutQuery.getGeneralExpense));
  generalExpenseList$ = this.store.pipe(select(closeoutQuery.getGeneralExpenseList));

  loadedSubContractors$ = this.store.pipe(select(closeoutQuery.getLoadedSubContractors));
  subContractors$ = this.store.pipe(select(closeoutQuery.getSubContractors));

  loadedFinalPricing$ = this.store.pipe(select(closeoutQuery.getLoadedFinalPricing));
  finalPricing$ = this.store.pipe(select(closeoutQuery.getFinalPricing));


  constructor(private store: Store<CloseoutPartialState>) { }

  loadAllLaborTotals(estimateId: string) {
    this.store.dispatch(new LoadAllLaborTotals(estimateId));
  }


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

  loadSubContractors(estimateId: string) {
    this.store.dispatch(new LoadSubContractors(estimateId));
  }

  loadFinalPricing(estimateId: string) {
    this.store.dispatch(new LoadFinalPricing(estimateId));
  }
}
