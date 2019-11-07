import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { CloseoutFacade, MaterialPricingModel, LaborPricingModel, RentalEquipmentPricingModel, GeneralExpensePricingModel, SubContractorsPricingModel, FinalPricingPayloadModel } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';
import { Observable } from 'rxjs';


@Component({
  selector: 'mep-finalmaster',
  templateUrl: './finalmaster.component.html',
  styleUrls: ['./finalmaster.component.scss']
})
export class FinalmasterComponent implements OnInit, OnDestroy {

  @Input() currencySymbol$: Observable<string>;

  constructor(private closeoutFacade: CloseoutFacade) { }
  alive= true;
  materialPricingModel: MaterialPricingModel;
  laborPricingModel: LaborPricingModel
  rentalEquipmentPricingModel: RentalEquipmentPricingModel;
  generalExpensePricingModel: GeneralExpensePricingModel;
  subContractorsPricingModel: SubContractorsPricingModel;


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
        }
    });
   }

  onMaterialChanged(e){
    this.closeoutFacade.updateMaterial(e);
  }

  onLaborChanged(e){
    this.closeoutFacade.updateLabor(e);
  }

  onRentalEquipmentChanged(e){
    this.closeoutFacade.updateRentalEquipment(e);
  }

  onGeneralExpenseChanged(e){
    this.closeoutFacade.updateGeneralExpense(e);
  }

  onSubContractorsChanged(e){
    this.closeoutFacade.updateSubContractors(e);
  }
  ngOnDestroy(){
    this.alive = false;
  }
}
