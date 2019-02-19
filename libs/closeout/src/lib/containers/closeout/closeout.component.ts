import { Component, OnInit } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-closeout',
  templateUrl: './closeout.component.html',
  styleUrls: ['./closeout.component.css']
})
export class CloseoutComponent implements OnInit {
  laborTotals=null;
  equipment = null;
  generalExpenses = null;
  subContractors = null;
  finalPricing = null;

  showLabor = true;
  showEquipment = false;
  showGE = false;
  showSubContractors = false;
  showFinal = false;

  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    this.laborTotals = this.closeoutFacade.allLaborTotals$;
    this.equipment = this.closeoutFacade.equipment$;
    this.generalExpenses = this.closeoutFacade.generalExpenses$;
    this.subContractors = this.closeoutFacade.subContractors$;
    this.finalPricing = this.closeoutFacade.finalPricing$;

    //grabing mocks from services, will need to switch to using the active EstimateId;
    this.closeoutFacade.loadAllLaborTotals('estimateId');
    this.closeoutFacade.loadEquipment('estimateId');
    this.closeoutFacade.loadGeneralExpenses('estimateId');
    this.closeoutFacade.loadSubContractors('estimateId');
    this.closeoutFacade.loadFinalPricing('estimateId');
  }


  showPanel(panel) {
    switch(panel){

      case 'equipment':
      this.showLabor = false;
      this.showEquipment = true;
      this.showGE = false;
      this.showSubContractors = false;
      this.showFinal = false;
      break;

      case 'ge':
      this.showLabor = false;
      this.showEquipment = false;
      this.showGE = true;
      this.showSubContractors = false;
      this.showFinal = false;
      break;

      case 'subContractors':
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = true;
        this.showFinal = false;
        break;

      case 'final':
      this.showLabor = false;
      this.showEquipment = false;
      this.showGE = false;
      this.showSubContractors = false;
      this.showFinal = true;
      break;



      case 'labor':
      default:
       this.showLabor = true;
       this.showEquipment = false;
       this.showGE = false;
       this.showSubContractors = false;
       this.showFinal = false;
       break;
    }
  }

}
