import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Component, OnInit, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { getCurrencySymbol } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { takeWhile, map, take, filter } from 'rxjs/operators';
import * as _ from 'lodash';
import { Observable, combineLatest } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { diff } from 'deep-object-diff';
import {
  FinalPricingPayloadModel,
  EquipmentPayloadModel,
  GeneralExpensePayloadModel,
  LaborPayloadModel,
  LaborRateType
} from '@hcworkspace/hcui/closeout/data-access';
import { watch } from 'rxjs-watcher';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
@Component({
  selector: 'mep-closeout',
  templateUrl: './closeout.component.html',
  styleUrls: ['./closeout.component.scss']
})
export class CloseoutComponent implements OnInit, OnDestroy {
  alive = true;

  subContractors = null;
  finalPricing = null;
  subSection = null; // used when "routing", only used for show panel methods to control if we show a sub-section/child component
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
  finalPricingState: FinalPricingPayloadModel;

  paramObj = {};
  currency$ = this.estimatesFacade.currency$;
  currencySymbol$: Observable<string>;
  updatedEquipmentPayload: EquipmentPayloadModel;
  updatedGeneralExpensePayload: GeneralExpensePayloadModel;

  equipmentState: EquipmentPayloadModel;
  expenseState: GeneralExpensePayloadModel;
  laborState: LaborPayloadModel;
  key: string;
  value: number;
  index: number;
  isBusy$: Observable<boolean>;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  isV2Estimate: boolean;

  private _finalPricingPayloadModel: FinalPricingPayloadModel;

  set finalPricingPayloadModel(value: FinalPricingPayloadModel) {
    if (!this._finalPricingPayloadModel || this._finalPricingPayloadModel == undefined) {
      this._finalPricingPayloadModel = value;
    } else {
      if (this._finalPricingPayloadModel) {
        this._finalPricingPayloadModel.id = value.id;
        this._finalPricingPayloadModel.footerProjectTotal = value.footerProjectTotal;
      }
    }
  }
  get finalPricingPayloadModel() {
    return this._finalPricingPayloadModel;
  }

  @Output() finalPricingChanged: EventEmitter<FinalPricingPayloadModel> = new EventEmitter();
  nextButtonTranslation: string;
  selectedEstimate: Estimate;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private route: ActivatedRoute,
    private estimatesFacade: EstimatesFacade,
    private translocoService: TranslocoService,
    private aptrinsic: AptrinsicService,
    private closeoutStateService: CloseoutStateService) {}

  ngOnInit() {
    this.closeoutFacade.equipment$
      .pipe(
        takeWhile(() => this.alive),
        watch('equipment', 900)
      )
      .subscribe(x => {
        this.updatedEquipmentPayload = _.cloneDeep(x);
        this.equipmentState = x;
      });
    this.closeoutFacade.generalExpense$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.updatedGeneralExpensePayload = _.cloneDeep(x);
      this.expenseState = x;
    });

    this.closeoutFacade.labor$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.laborState = _.cloneDeep(x);
    });

    // Only intention of this subject in closeoutfacade is to provide a way to "route"
    // from a grandhild component (eg, mep-finallabordetail) into a tab or subsection of a closeout tab
    // Note: this.subSection used as @Input on child component (see labor.component for example)
    this.closeoutFacade.closeoutNavModel$.pipe(takeWhile(() => this.alive)).subscribe(closeoutNavModel => {
      this.showPanel(closeoutNavModel.startTab, closeoutNavModel.subSection);
    });

    this.selectedPanel = 'labor';
    this.navToLaborLanding = false; //if we're coming from another lib/outside closeout menu, we want
    //to navigate to rental equipment on RentalEquipment click
    //vs..when we're in a button click of the page, we want to
    //stay on the labor page via LaborLandingShow(true)
    this.closeoutFacade.loadFinalPricing();

    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map(data => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.closeoutFacade.finalPricing$
      .pipe(
        filter(data => !!data),
        takeWhile(() => this.alive)
      )
      .subscribe(data => {
        this.finalPricingPayloadModel = _.cloneDeep(data);
        this.finalPricingState = data;
      });

    this.nextButtonText = this.nextButtonTranslation = this.translocoService.translate(
      'closeout.header.rentalEquipment'
    );

    combineLatest([this.estimatesFacade.allEstimates$, this.closeoutFacade.finalPricing$])
      .pipe(
        takeWhile(() => this.alive),
        filter(([estimates, finalPricing]) => finalPricing != null)
      )
      .subscribe(([estimates, finalPricing]) => {
        this.selectedEstimate = estimates.find(estimate => estimate.id === finalPricing.estimateId);
      });

    this.isBusy$ = this.closeoutFacade.isBusy$;
    this.isNewApplicationNavigationEnabled$ = this.closeoutStateService.featureNewApplicationNavigation$;

    this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      if (selectedEstimate?.version === 2) {
        this.isV2Estimate = true;
      } else {
        this.isV2Estimate = false;
      }
    });
  }

  onSaveEquipment(e: EquipmentPayloadModel) {
    this.handleEquipmentChange(e);
    this.isV2Estimate ? this.closeoutFacade.saveEquipmentUsingLineItemData(e) : this.closeoutFacade.saveEquipment(e);
  }

  onSaveGeneralExpense(e: GeneralExpensePayloadModel) {
    this.handleExpenseChange(e);
    this.isV2Estimate ? this.closeoutFacade.saveGeneralExpenseUsingLineItemData(e) : this.closeoutFacade.saveGeneralExpense(e);
  }

  onSaveLabor(e: LaborPayloadModel) {
    this.aptrinsicHandleLaborChange(e);
    this.isV2Estimate ? this.closeoutFacade.saveLaborUsingLineItemData(e) : this.closeoutFacade.saveLabor(e);
  }

  onUpdateFooterNav(callingComponent: string) {
    this.callingComponetRef = callingComponent;
    switch (callingComponent) {
      case 'mep-crewrate': {
        this.navToLaborLanding = true;
        this.nextButtonText = this.translocoService.translate('labor');
        this.selectedPanel = 'labor';
        this.showLabor = true;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;
      }
      case 'mep-indirectlabor': {
        this.navToLaborLanding = true;
        this.nextButtonText = this.translocoService.translate('labor');
        this.selectedPanel = 'labor';
        this.showLabor = true;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;
      }
      case 'mep-breakmaster': {
        this.navToLaborLanding = true;
        this.nextButtonText = this.translocoService.translate('labor');
        this.selectedPanel = 'labor';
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

  showPanel(panel, subSection = null) {
    this.subSection = subSection;
    this.selectedPanel = panel;
    this.nextButtonVisible = true;
    switch (panel) {
      case 'equipment':
        this.nextButtonText = this.translocoService.translate('closeout.header.generalExpenses');
        this.showLabor = false;
        this.showEquipment = true;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'ge':
        this.nextButtonText = this.translocoService.translate('closeout.header.subContractors');
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = true;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'subContractors':
        this.nextButtonText = this.translocoService.translate('closeout.header.finalPricing');
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = true;
        this.showFinal = false;
        break;

      case 'final':
        this.nextButtonText = this.translocoService.translate('closeout.backToAllEstimates');
        this.nextButtonVisible = false;
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = false;
        this.showFinal = true;
        break;

      case 'labor':
      default:
        this.closeoutFacade.LaborLandingShow(true); //is false on init intentionally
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
    // No navigation to subsections when using Next buttons
    this.subSection = null;
    const selectedPanel = this.selectedPanel;
    switch (selectedPanel) {
      case 'equipment':
        this.nextButtonText = this.translocoService.translate('closeout.header.subContractors');
        this.selectedPanel = 'ge';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = true;
        this.showSubContractors = false;
        this.showFinal = false;
        break;

      case 'ge':
        this.nextButtonText = this.translocoService.translate('closeout.header.finalPricing');
        this.selectedPanel = 'subContractors';
        this.showLabor = false;
        this.showEquipment = false;
        this.showGE = false;
        this.showSubContractors = true;
        this.showFinal = false;
        break;

      case 'subContractors':
        this.nextButtonText = this.translocoService.translate('closeout.backToAllEstimates');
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
        if (this.navToLaborLanding) {
          //infers we're showing/hiding page content via button clicks vs original navigation to page
          this.closeoutFacade.LaborLandingShow(true); //is false on init intentionally
          this.nextButtonText = this.nextButtonTranslation;
          this.showLabor = true;
          this.showEquipment = false;
        } //infers original navigation to this page where this.navToLaborLanding = false
        else {
          this.nextButtonText = this.translocoService.translate('closeout.header.generalExpenses');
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
    this.aptriniscHandleDataChange(e);
    this.isV2Estimate ? this.closeoutFacade.updateTotalsUsingLineItemData(this.finalPricingPayloadModel) : this.closeoutFacade.updateTotals(this.finalPricingPayloadModel);
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }

  //  ** begin aptrinsic
  aptriniscHandleDataChange(e) {
    let changed = true;
    if (e.previousValue === 0) {
      changed = false;
    }

    var ekp = diff(this.finalPricingState, this.finalPricingPayloadModel);
    var keys = Object.keys(ekp);

    if (keys[0] === 'footerTax') {
      this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeTax, {
        [this.aptrinsic.Activity]: 'Final Pricing',
        [this.aptrinsic.Level]: 'Estimate',
        [this.aptrinsic.IsChange]: changed,
        [this.aptrinsic.Value]: e.value
      });
    }

    if (keys[0] === 'footerOverhead') {
      this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeOverhead, {
        [this.aptrinsic.Activity]: 'Final Pricing',
        [this.aptrinsic.Level]: 'Estimate',
        [this.aptrinsic.IsChange]: changed,
        [this.aptrinsic.Value]: e.value
      });
    }

    if (keys[0] === 'footerMarkup') {
      this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeMarkup, {
        [this.aptrinsic.Activity]: 'Final Pricing',
        [this.aptrinsic.Level]: 'Estimate',
        [this.aptrinsic.IsChange]: changed,
        [this.aptrinsic.Value]: e.value
      });
    }
  }

  handleEquipmentChange(equipment: EquipmentPayloadModel) {
    try {
      this.value = null;
      this.key = null;
      this.index = -1;
      // what's different
      var ekp = diff(this.equipmentState, equipment);
      this.iterate(ekp);

      if (this.key !== 'delete') {
        if (this.key === 'tax') {
          let changed = true;
          if (this.equipmentState.equipmentList[this.index].tax === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeTax, {
            [this.aptrinsic.Activity]: 'Rental Equipment',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value
          });
        }

        if (this.key === 'overhead') {
          let changed = true;
          if (this.equipmentState.equipmentList[this.index].overhead === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeOverhead, {
            [this.aptrinsic.Activity]: 'Rental Equipment',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value
          });
        }

        if (this.key === 'markup') {
          let changed = true;
          if (this.equipmentState.equipmentList[this.index].markup === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeMarkup, {
            [this.aptrinsic.Activity]: 'Rental Equipment',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value
          });
        }
      }
    } catch (e) {
      console.error('handle equipment failure ' + e);
    }
  }

  handleExpenseChange(expense: GeneralExpensePayloadModel) {
    try {
      this.value = null;
      this.key = null;
      this.index = -1;
      // what's different
      var ekp = diff(this.expenseState, expense);
      this.iterate(ekp);

      if (this.key !== 'delete') {
        if (this.key === 'tax') {
          let changed = true;
          if (this.expenseState.generalExpenseList[this.index].tax === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeTax, {
            [this.aptrinsic.Activity]: 'General Expenses',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value
          });
        }

        if (this.key === 'overhead') {
          let changed = true;
          if (this.expenseState.generalExpenseList[this.index].overhead === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeOverhead, {
            [this.aptrinsic.Activity]: 'General Expenses',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value
          });
        }

        if (this.key === 'markup') {
          let changed = true;
          if (this.expenseState.generalExpenseList[this.index].markup === 0) {
            changed = false;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeMarkup, {
            [this.aptrinsic.Activity]: 'General Expenses',
            [this.aptrinsic.Level]: 'Item',
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value
          });
        }
      }
    } catch (e) {
      console.error('handle expense failure ' + e);
    }
  }

  iterate(obj) {
    if (obj) {
      Object.keys(obj).forEach(key => {
        const parse = Number(key);

        if (!isNaN(parse)) {
          this.index = parse;
        }
        if (typeof obj[key] === 'object') {
          this.iterate(obj[key]);
        } else {
          this.key = key;
          this.value = obj[key];
        }
      });
    }
  }

  aptrinsicHandleLaborChange(labor: LaborPayloadModel) {
    try {
      this.value = null;
      this.key = null;
      this.index = -1;
      // what's different
      var ekp = diff(this.laborState, labor);
      this.iterate(ekp);

      let bothPopulated = false;
      let tableType = 'Average';
      if (labor.rateType === LaborRateType.Crew) {
        tableType = 'Calculated';
      }

      if (this.key !== 'delete') {
        if (this.key === 'burden') {
          let changed = true;
          if (labor.rateType === LaborRateType.Blended) {
            if (this.laborState.blended.burden === 0) {
              changed = false;
            }
            bothPopulated = labor.blended.burden !== 0 && labor.blended.fringe !== 0;
          } else {
            if (this.laborState.crewItemList[this.index].burden === 0) {
              changed = false;
            }
            bothPopulated = labor.crewItemList[this.index].burden !== 0 && labor.crewItemList[this.index].fringe !== 0;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeBurden, {
            [this.aptrinsic.TableType]: tableType,
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value,
            [this.aptrinsic.AreBothPopulated]: bothPopulated
          });
        }

        if (this.key === 'fringe') {
          let changed = true;
          if (labor.rateType === LaborRateType.Blended) {
            if (this.laborState.blended.fringe === 0) {
              changed = false;
            }
            bothPopulated = labor.blended.burden !== 0 && labor.blended.fringe !== 0;
          } else {
            if (this.laborState.crewItemList[this.index].fringe === 0) {
              changed = false;
            }
            bothPopulated = labor.crewItemList[this.index].burden !== 0 && labor.crewItemList[this.index].fringe !== 0;
          }
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeFringe, {
            [this.aptrinsic.TableType]: tableType,
            [this.aptrinsic.IsChange]: changed,
            [this.aptrinsic.Value]: this.value,
            [this.aptrinsic.AreBothPopulated]: bothPopulated
          });
        }

        if (this.key === 'description') {
          this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeCalcLaborName, {
            [this.aptrinsic.RowNum]: this.index,
            [this.aptrinsic.NewName]: this.value
          });
        }
      }
    } catch (e) {
      console.error('handle labor failure ' + e);
    }
  }

  // ** end aptrinsic

  exportEstimate() {
    this.closeoutStateService.exportEstimate(this.selectedEstimate);
  }

  ngOnDestroy() {
    // Ensure pricing data is not preserved on state when going estimate1 -> estimates -> new estimate
    this.closeoutFacade.resetFinalPricing();
    // Set some default values for the closeout nav/routing tracker
    this.closeoutFacade.setCloseoutNavModel({ startTab: 'labor', subSection: null });
    this.alive = false;
    this.closeoutFacade.unloadGeneralExpense();
    this.closeoutFacade.unloadEquipment();
    this.closeoutFacade.unloadSubcontractors();
  }
}
