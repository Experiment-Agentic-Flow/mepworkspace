import { EquipmentPayloadModel, GeneralExpensePayloadModel, LaborPayloadModel, ContractPayloadModel } from '@hcworkspace/persist';
import { Component, OnInit, Inject, LOCALE_ID } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';
import { getLocaleCurrencySymbol } from '@angular/common';
import { Router } from '@angular/router';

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
  selectedPanel: string;
  nextButtonText = 'Rental Equipment';
  subAsync = this.closeoutFacade.subGroups$;
  callingComponetRef: string;
  navToLaborLanding: boolean;
  nextButtonVisible = true;
  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string, private router: Router) { }

  ngOnInit() {
    this.selectedPanel = 'labor';
    this.navToLaborLanding = false;//if we're coming from another lib/outside closeout menu, we want
    //to navigate to rental equipment on RentalEquipment click
    //vs..when we're in a button click of the page, we want to
    //stay on the labor page via LaborLandingShow(true)
    this.currencyCode = getLocaleCurrencySymbol(this.locale);
    this.closeoutFacade.loadFinalPricing();
  }

  onSaveEquipment(e: EquipmentPayloadModel) {
    this.closeoutFacade.saveEquipment(e);
  }

  onSaveGeneralExpense(e: GeneralExpensePayloadModel) {
    this.closeoutFacade.saveGeneralExpense(e);
  }

  onSaveLabor(e: LaborPayloadModel) {
    this.closeoutFacade.saveLabor(e);
  }

  // onSaveSubContractor(e: ContractPayloadModel){
  //   this.closeoutFacade.saveSub(e); 
  // }

  onUpdateFooterNav(callingComponent: string) {
    this.callingComponetRef = callingComponent;
    switch (callingComponent) {
      case 'mep-crewrate':
        {
          this.navToLaborLanding = true;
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
          this.navToLaborLanding = true;
          this.nextButtonText = 'Labor';
          this.selectedPanel = 'labor'
          this.showLabor = true;
          this.showEquipment = false;
          this.showGE = false;
          this.showSubContractors = false;
          this.showFinal = false;
          break;
        }
      case 'mep-breakmaster':
        {
          this.navToLaborLanding = true;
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
    this.callingComponetRef = null;
  }

  showPanel(panel) {
    this.selectedPanel = panel;
    this.nextButtonVisible = true;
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
        this.nextButtonVisible = false;
        this.nextButtonText = 'Return to All Estimates';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = true;
        break;

      case 'labor':
      default:
        this.closeoutFacade.LaborLandingShow(true);//is false on init intentionally
        this.nextButtonText = 'Rental Equipment';
        this.showLabor = true;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;
    }
  }

  // showPreviousPanel() {
  //   const selectedPanel = this.selectedPanel;
  //   switch (selectedPanel) {
  //     case 'equipment':
  //       this.nextButtonText = 'Rental Equipment';
  //       this.selectedPanel = 'labor';
  //       this.showLabor = true;
  //       this.showEquipment = false;
  //       this.showGE = false;
  //       this.showSubContractors = false;
  //       this.showFinal = false;
  //       break;

  //     case 'ge':
  //       this.selectedPanel = 'equipment';
  //       this.nextButtonText = 'General Expense';
  //       this.showLabor = false;
  //       this.showEquipment = true;
  //       this.showGE = false;
  //       this.showSubContractors = false;
  //       this.showFinal = false;
  //       break;

  //     case 'subContractors':
  //       this.nextButtonText = 'Sub-Contractors';
  //       this.selectedPanel = 'ge';
  //       this.showLabor = false;
  //       this.showEquipment = false;
  //       this.showGE = true;
  //       this.showSubContractors = false;
  //       this.showFinal = false;
  //       break;

  //     case 'final':
  //       this.nextButtonText = 'Final Pricing';
  //       this.selectedPanel = 'subContractors';
  //       this.showLabor = false;
  //       this.showEquipment = false;
  //       this.showGE = false;
  //       this.showSubContractors = true;
  //       this.showFinal = false;
  //       break;

  //     case 'labor':
  //     default:
  //       this.nextButtonText = 'Rental Equipment';
  //       this.selectedPanel = 'labor';
  //       this.showLabor = true;
  //       this.showEquipment = false;
  //       this.showGE = false;
  //       this.showSubContractors = false;
  //       this.showFinal = false;
  //       //special handling if current this.nextButtonText='labor'
  //       //const spythisnextButtonText = this.nextButtonText;
  //       if (this.callingComponetRef) {
  //         this.closeoutFacade.DirectLaborTotalsShow(true);
  //       } else {
  //         //navigate to summary
  //         this.router.navigate(['summary']);
  //       }
  //       break;
  //   }
  // }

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
        this.nextButtonVisible = false;
        this.nextButtonText = 'Return to All Estimates';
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

       // this.selectedPanel = 'labor';
        if (this.navToLaborLanding)//infers we're showing/hiding page content via button clicks vs original navigation to page
        {this.selectedPanel = 'labor';
          this.closeoutFacade.LaborLandingShow(true);//is false on init intentionally
          this.showLabor = true;
          this.showEquipment = false;
          this.nextButtonText = 'Rental Equipment';
        }
        else  //infers original navigation to this page from outside menu where this.navToLaborLanding = false
        {
          this.selectedPanel = 'ge';
          this.showLabor = false;
          this.showEquipment = true;
          this.nextButtonText = 'General Expenses';
        }

        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;
    } 
  }


  // navigateEstimate() {
  //   this.router.navigate(['estimates']);
  // }

}
