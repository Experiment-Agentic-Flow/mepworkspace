import { EquipmentPayloadModel, GeneralExpensePayloadModel, LaborPayloadModel, ContractPayloadModel } from '@hcworkspace/persist';
import { Component, OnInit, Inject, LOCALE_ID } from '@angular/core';
import { CloseoutFacade, CloseoutService } from '@hcworkspace/persist';
import { getLocaleCurrencySymbol } from '@angular/common';
 

@Component({
  selector: 'mep-closeout',
  templateUrl: './closeout.component.html',
  styleUrls: ['./closeout.component.scss']
})
export class CloseoutComponent implements OnInit {
  //laborTotals = null;
  currencyCode: string;
  subContractors = null;
  finalPricing = null;

  showLabor = true;
  showEquipment = false;
  showGE = false;
  showSubContractors = false;
  showFinal = false;
  selectedPanel = 'labor';
  nextButtonText='Rental Equipment';
  
  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string) { }

  ngOnInit() {
    //this.laborTotals = this.closeoutFacade.allLaborTotals$;
    //this.closeoutFacade.loadAllLaborTotals('estimateId');
    //devnote: note that EquipmentResolverService ensures that 
    //equipment and general expense data are already loaded before we get to this page
    this.currencyCode = getLocaleCurrencySymbol(this.locale);
 
    //this.subContractors = this.closeoutFacade.subContractors$;
    this.finalPricing = this.closeoutFacade.finalPricing$;

    //grabing mocks from services, will need to switch to using the active EstimateId;
   
    //this.closeoutFacade.loadSubContractors('estimateId');
    this.closeoutFacade.loadFinalPricing('estimateId');
  }

  onSaveEquipment(e: EquipmentPayloadModel) {
    this.closeoutFacade.saveEquipment(e);
  }

  onSaveGeneralExpense(e: GeneralExpensePayloadModel) {
    this.closeoutFacade.saveGeneralExpense(e);
  }

  onSaveLabor(e: LaborPayloadModel){
    this.closeoutFacade.saveLabor(e);
  }

  onSaveSubContractor(e: ContractPayloadModel){
    //this.closeoutFacace.saveSubContractor(e);
  }

  onUpdateFooterNav(callingComponent: string){
    switch (callingComponent) {
      case 'mep-crewrate':
        {
          this.nextButtonText = 'Labor';
          this.selectedPanel = 'labor'
          this.showLabor = true;
          this.showEquipment = false;
          this.showGE = false;
          this.showSubContractors = false;
          this.showFinal = false;
          break;
        }
      case 'mep-indirectlabor':
        {
          this.nextButtonText = 'Labor';
          this.selectedPanel = 'labor'
          this.showLabor = true;
          this.showEquipment = false;
          this.showGE = false;
          this.showSubContractors = false;
          this.showFinal = false;
          break;
        }

  }
}

  showPanel(panel) {
    this.selectedPanel = panel;
    //console.log("selectedPanel: " + this.selectedPanel);
    switch (panel) {
      case 'equipment':
        this.nextButtonText = 'General Expense';
        this.showLabor = false;
        this.showEquipment = true;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

        case 'ge':
        this.nextButtonText = 'Sub Contractors';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = true;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'subContractors':
        this.nextButtonText = 'Final Pricing';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = true;
        this.showFinal = false;
        break;

      case 'final':
        this.nextButtonText = 'Final Pricing';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = true;
        break;

      case 'labor':
      default:
        this.nextButtonText = 'Rental Equipment';
        this.showLabor = true;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;
    }
  }

  showPreviousPanel() {
    const selectedPanel = this.selectedPanel;
    switch (selectedPanel) {
      case 'equipment':
       this.nextButtonText = 'Rental Equipment';
        this.selectedPanel = 'labor';
        this.showLabor = true;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'ge':
        this.selectedPanel = 'equipment';
        this.nextButtonText = 'General Expense';
        this.showLabor = false;
        this.showEquipment = true;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'subContractors':
        this.nextButtonText = 'Sub-Contractors';
        this.selectedPanel = 'ge';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = true;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'final':
        this.nextButtonText = 'Final Pricing';
        this.selectedPanel = 'subContractors';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = true;
        this.showFinal = false;
        break;

      case 'labor':
      default:
        this.nextButtonText = 'Rental Equipment';
        this.selectedPanel = 'labor';
        this.showLabor = true;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;
    }
  }

  showNextPanel() {
    const selectedPanel = this.selectedPanel;
    switch (selectedPanel) {
      case 'equipment':
        this.nextButtonText = 'General Expenses';
        this.selectedPanel = 'ge';
        this.showLabor = false;
        this.showEquipment = true;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'ge':
        this.nextButtonText = 'Sub-contractors';
        this.selectedPanel = 'subContractors';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = true;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'subContractors':
        this.nextButtonText = 'Final Pricing';
        this.selectedPanel = 'final';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = true;
        this.showFinal = false;
        break;

      case 'final':
        this.nextButtonText = 'Final Pricing';
        this.selectedPanel = 'final';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = true;
        break;

      case 'labor':
      default:
        this.closeoutFacade.DirectLaborTotalsShow(true);
        this.nextButtonText = 'Rental Equipment';
        this.selectedPanel = 'equipment';
        this.closeoutFacade.LaborLandingShow(true);
        this.showLabor = true;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;
    }
  }

}
