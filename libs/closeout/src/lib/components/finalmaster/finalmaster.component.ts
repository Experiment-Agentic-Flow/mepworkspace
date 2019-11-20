import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { CloseoutFacade, MaterialPricingModel, LaborPricingModel, RentalEquipmentPricingModel, GeneralExpensePricingModel, SubContractorsPricingModel } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { AptrinsicService } from '@hcworkspace/gainsight';


@Component({
  selector: 'mep-finalmaster',
  templateUrl: './finalmaster.component.html',
  styleUrls: ['./finalmaster.component.scss']
})
export class FinalmasterComponent implements OnInit, OnDestroy {

  @Input() currencySymbol$: Observable<string>;

  constructor(private closeoutFacade: CloseoutFacade, private aptrinsic: AptrinsicService) { }
  alive= true;
  materialPricingModel: MaterialPricingModel;
  laborPricingModel: LaborPricingModel
  rentalEquipmentPricingModel: RentalEquipmentPricingModel;
  reModelState: RentalEquipmentPricingModel;

  generalExpensePricingModel: GeneralExpensePricingModel;
  geModelState: GeneralExpensePricingModel;

  subContractorsPricingModel: SubContractorsPricingModel;
  subModelState: SubContractorsPricingModel;


  ngOnInit() {
    this.closeoutFacade.finalPricing$.pipe(takeWhile(() => this.alive)).subscribe(x=>{
        //making copy so component values are immutable and redux takes care of state change
        //without the if, page gets f12 errors
        if(x){
         this.materialPricingModel = {...x.materialPricing};
         this.laborPricingModel = {...x.laborPricing};
         this.rentalEquipmentPricingModel = {...x.rentalEquipmentPricing};
         this.generalExpensePricingModel = {... x.generalExpensePricing};
         this.subContractorsPricingModel =  {...x.subContractorsPricing};

         this.geModelState = {...x.generalExpensePricing};
         this.reModelState = {...x.rentalEquipmentPricing};
         this.subModelState = {...x.subContractorsPricing};
        }
    });
   }

  onMaterialChanged(e){
    this.closeoutFacade.updateMaterial(e);
  }

  onLaborChanged(e){
    this.closeoutFacade.updateLabor(e);
  }

  onRentalEquipmentChanged(e: RentalEquipmentPricingModel){
    this.aptrinsicHandleRentalEquipmentChange(e);
    this.closeoutFacade.updateRentalEquipment(e);
  }


  onGeneralExpenseChanged(e){
    this.aptriniscHandleGeneralExpenseChange(e);
    this.closeoutFacade.updateGeneralExpense(e);
  }


  onSubContractorsChanged(e){
    this.aptrinsicHandleContractorChange(e);
    this.closeoutFacade.updateSubContractors(e);
  }

  //  ** begin aptrinsic
  aptrinsicHandleRentalEquipmentChange(e) {
    let changed = true;
    if (this.reModelState.adjustment === 0) {
      changed = false;
    };
    this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeAdjustment, {[this.aptrinsic.Activity]: "Rental Equipment", [this.aptrinsic.Level]: "Category", [this.aptrinsic.IsChange]: changed, [this.aptrinsic.Value]: e.adjustment });
  }

  aptriniscHandleGeneralExpenseChange(e) {
    let changed = true;
    if (this.geModelState.adjustment === 0) {
      changed = false;
    };
    this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeAdjustment, {[this.aptrinsic.Activity]: "General Expenses", [this.aptrinsic.Level]: "Category", [this.aptrinsic.IsChange]: changed, [this.aptrinsic.Value]: e.adjustment });    
  }

  aptrinsicHandleContractorChange(e) {
    let changed = true;
    if (this.subModelState.adjustment === 0) {
      changed = false;
    };
    this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeAdjustment, {[this.aptrinsic.Activity]: "Subcontractors", [this.aptrinsic.Level]: "Category", [this.aptrinsic.IsChange]: changed, [this.aptrinsic.Value]: e.adjustment });    
  }
  //  ** end aptrinsic
  
  ngOnDestroy(){
    this.alive = false;
  }
}
