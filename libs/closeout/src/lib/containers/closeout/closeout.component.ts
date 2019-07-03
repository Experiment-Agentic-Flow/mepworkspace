import { EquipmentPayloadModel, GeneralExpensePayloadModel, LaborPayloadModel, FinalPricingPayloadModel, LicenseFacade } from '@hcworkspace/persist';
import { Component, OnInit, Inject, LOCALE_ID, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';
import { getLocaleCurrencySymbol } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { takeWhile, withLatestFrom } from 'rxjs/operators';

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
  laborAsync = this.closeoutFacade.labor$;
  finalPricingPayloadModel: FinalPricingPayloadModel;
  alive = true;
  paramObj = {};
  
  @Output() finalPricingChanged: EventEmitter<FinalPricingPayloadModel> = new EventEmitter();

  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string, private route: ActivatedRoute) { }

  ngOnInit() {

    this.selectedPanel = 'labor';
    this.navToLaborLanding = false;//if we're coming from another lib/outside closeout menu, we want
    //to navigate to rental equipment on RentalEquipment click
    //vs..when we're in a button click of the page, we want to
    //stay on the labor page via LaborLandingShow(true)
    this.currencyCode = getLocaleCurrencySymbol(this.locale);
    this.closeoutFacade.loadFinalPricing();

    // this.closeoutFacade.finalPricing$.pipe(takeWhile(() => this.alive)).subscribe(x => {
    //   //making copy so component values are immutable and redux takes care of state change
    //   this.finalPricingPayloadModel = { ...x };
    // });


    this.closeoutFacade.loadedFinalPricing$
      .pipe(
        takeWhile(() => this.alive),
        withLatestFrom(this.closeoutFacade.finalPricing$)
      )
      .subscribe(([isLoaded, finalPricing]) => {
        if (isLoaded) {
          //making copy so component values are immutable and redux takes care of state change
          this.finalPricingPayloadModel = { ...finalPricing };
        }
      });

    // Grab query parameters (https://alligator.io/angular/query-parameters/)
    if (this.route.queryParamMap) {
      this.route.queryParamMap.subscribe(params => {
        this.paramObj = { ...params.keys, ...params };

        if (this.paramObj["params"] && this.paramObj["params"]["startTab"]) {
          this.showPanel(this.paramObj["params"]["startTab"]);
        }
      });
    }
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
    switch (panel) {
      case 'equipment':
        this.nextButtonText = 'General Expenses';
        this.showLabor = false;
        this.showEquipment = true;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'ge':
        this.nextButtonText = 'Sub-contractors';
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
        this.nextButtonText = 'Back to All Estimates';
        this.nextButtonVisible = false;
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

  showNextPanel() {
    const selectedPanel = this.selectedPanel;
    switch (selectedPanel) {
      case 'equipment':
        this.nextButtonText = 'Sub-contractors';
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
        this.nextButtonText = 'Back to All Estimates';
        this.nextButtonVisible = false;
        this.selectedPanel = 'final';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = true;
        break;

      case 'final':
        // Should never enter in here as the button should not be in the DOM
        break;
      case 'labor':
      default:
        this.closeoutFacade.DirectLaborTotalsShow(true);

        this.selectedPanel = 'labor';
        if (this.navToLaborLanding)//infers we're showing/hiding page content via button clicks vs original navigation to page
        {
          this.closeoutFacade.LaborLandingShow(true);//is false on init intentionally
          this.nextButtonText = 'Rental Equipment';
          this.showLabor = true;
          this.showEquipment = false;
        }
        else //infers original navigation to this page where this.navToLaborLanding = false
        {
          this.nextButtonText = 'General Expenses';
          this.showLabor = false;
          this.showEquipment = true;
          this.selectedPanel = 'equipment';
        }
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;
    }
  }

  onDataChange(e) {
    // this.finalPricingChanged.emit(this.finalPricingPayloadModel);
    this.closeoutFacade.saveFinalPricing(this.finalPricingPayloadModel);
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }

}
