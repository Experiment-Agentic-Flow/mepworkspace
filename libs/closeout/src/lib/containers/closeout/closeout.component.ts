import { EquipmentPayloadModel, GeneralExpensePayloadModel } from '@hcworkspace/persist';
import { Component, OnInit } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';
@Component({
  selector: 'mep-closeout',
  templateUrl: './closeout.component.html',
  styleUrls: ['./closeout.component.scss']
})
export class CloseoutComponent implements OnInit {
  laborTotals = null;

  subContractors = null;
  finalPricing = null;

  showLabor = true;
  showEquipment = false;
  showGE = false;
  showSubContractors = false;
  showFinal = false;
  selectedPanel = 'labor';
  nextButtonText='Rental Equipment';
  constructor(private closeoutFacade: CloseoutFacade, ) { }

  ngOnInit() {
    this.laborTotals = this.closeoutFacade.allLaborTotals$;
    //devnote: note that EquipmentResolverService ensures that 
    //equipment and general expense data are already loaded before we get to this page
   
    this.subContractors = this.closeoutFacade.subContractors$;
    this.finalPricing = this.closeoutFacade.finalPricing$;

    //grabing mocks from services, will need to switch to using the active EstimateId;
    this.closeoutFacade.loadAllLaborTotals('estimateId');
    this.closeoutFacade.loadSubContractors('estimateId');
    this.closeoutFacade.loadFinalPricing('estimateId');
   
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

  onSaveEquipment(e: EquipmentPayloadModel) {
    this.closeoutFacade.saveEquipment(e);
  }

  onSaveGeneralExpense(e: GeneralExpensePayloadModel) {
    this.closeoutFacade.saveGeneralExpense(e);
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
        this.nextButtonText = 'Sub Contractors';
        this.selectedPanel = 'ge';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = true;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'ge':
        this.nextButtonText = 'Final Pricing';
        this.selectedPanel = 'subContractors';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = true;
        this.showFinal = false;
        break;

      case 'subContractors':
        this.nextButtonText = 'Final Pricing';
        this.selectedPanel = 'final';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = true;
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
        this.nextButtonText = 'General Expense';
        this.selectedPanel = 'equipment';
        this.showLabor = false;
        this.showEquipment = true;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;
    }
  }

}
