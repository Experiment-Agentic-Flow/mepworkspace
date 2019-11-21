import { EquipmentPayloadModel, GeneralExpensePayloadModel, LaborPayloadModel, FinalPricingPayloadModel, EstimatesFacade } from '@hcworkspace/persist';
import { Component, OnInit, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';
import { getCurrencySymbol } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { takeWhile, map, take } from 'rxjs/operators';
import * as _ from 'lodash';
import { Observable } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-closeout',
  templateUrl: './closeout.component.html',
  styleUrls: ['./closeout.component.scss']
})
export class CloseoutComponent implements OnInit, OnDestroy {
  subContractors = null;
  finalPricing = null;

  showLabor = true;
  showEquipment = false;
  showGE = false;
  showSubContractors = false;
  showFinal = false;
  selectedPanel: string;
  nextButtonText: string;
  subAsync = this.closeoutFacade.subGroups$;
  callingComponetRef: string;
  navToLaborLanding: boolean;
  nextButtonVisible = true;
  laborAsync = this.closeoutFacade.labor$;
  breakdownAsync = this.closeoutFacade.breakdown$;
  finalPricingPayloadModel: FinalPricingPayloadModel;
  alive = true;
  paramObj = {};
  currency$ = this.estimatesFacade.currency$;
  currencySymbol$: Observable<string>;
  updatedEquipmentPayload: EquipmentPayloadModel;
  updatedGeneralExpensePayload: GeneralExpensePayloadModel;
  @Output() finalPricingChanged: EventEmitter<FinalPricingPayloadModel> = new EventEmitter();
  nextButtonTranslation: string;

  constructor(private closeoutFacade: CloseoutFacade, private route: ActivatedRoute, private estimatesFacade: EstimatesFacade, private translocoService: TranslocoService ) {}

  ngOnInit() {
    this.closeoutFacade.equipment$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.updatedEquipmentPayload = _.cloneDeep(x);
    });
    this.closeoutFacade.generalExpense$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.updatedGeneralExpensePayload = _.cloneDeep(x);
    });
    this.selectedPanel = 'labor';
    this.navToLaborLanding = false;//if we're coming from another lib/outside closeout menu, we want
    //to navigate to rental equipment on RentalEquipment click
    //vs..when we're in a button click of the page, we want to
    //stay on the labor page via LaborLandingShow(true)
    this.closeoutFacade.loadFinalPricing();

    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map( data => {
        return getCurrencySymbol(data.toString(),"narrow");
      }
    ));

    this.closeoutFacade.finalPricing$.pipe(
      takeWhile( () => this.alive)
    )
    .subscribe( data => {
      this.finalPricingPayloadModel = _.cloneDeep(data);
    })

    // Grab query parameters (https://alligator.io/angular/query-parameters/)
    if (this.route.queryParamMap) {
      this.route.queryParamMap.subscribe(params => {
        this.paramObj = { ...params.keys, ...params };

        if (this.paramObj["params"] && this.paramObj["params"]["startTab"]) {
          this.showPanel(this.paramObj["params"]["startTab"]);
        }
      });
    }

    this.nextButtonText = this.nextButtonTranslation = this.translocoService.translate('closeout.header.rentalEquipment');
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
        this.nextButtonText = this.nextButtonTranslation;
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
          this.nextButtonText = this.nextButtonTranslation;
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
        this.navToLaborLanding = false; //back on labor landing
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

  ngOnDestroy() {
    this.alive = false;
  }
}
