import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CloseoutFacade, LaborPayloadModel, LaborSection } from '@hcworkspace/hcui/closeout/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from 'rxjs';
import { take, takeWhile } from 'rxjs/operators';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-labor',
  templateUrl: './labor.component.html',
  styleUrls: ['./labor.component.scss'],
})
export class LaborComponent implements OnInit, OnDestroy {
  @Input() currencySymbol$: Observable<string>;
  @Input() currency$: Observable<string>;
  @Input() subSection: string;
  @Input() estimateVersion2 = false;
  @Output() updateFooterNav: EventEmitter<string> = new EventEmitter();
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();
  laborAsync = this.closeoutFacade.labor$;
  breakdownAsync = this.closeoutFacade.breakdown$;

  directLaborMenuVisible = true;
  crewRateVisible = false;

  indirectLaborMenuVisible = true;
  indirectLaborVisible = false;

  breakdownLaborMenuVisible = true;
  breakMasterVisible = false;

  isLaborLanded: boolean;
  showDirectLaborTotal: boolean;
  alive = true;
  isUKLicense: boolean;
  isCHLicense: boolean;
  returnToLaborVisible: boolean;
  estimateId: string;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private stateService: CloseoutStateService,
    private estimatesFacade: HcuiEstimatesFacade,
    private _router: Router
  ) {
    this.stateService.featureFlagData$.pipe(take(1)).subscribe((featureFlagData) => {
      this.isUKLicense = featureFlagData.TruEst_UKLicense;
      this.isCHLicense = featureFlagData.TruEst_SwissLicense;
    });
  }

  public get indirectLabourGridPaddingColumns_Css() {
    if (this.isUKLicense) {
      return 'col-2';
    } else if (this.isCHLicense) {
      return 'col-1';
    }
    return null;
  }

  public get indirectLabourGridMainContent_Css(): string {
    if (this.isUKLicense) {
      return 'col-8';
    } else if (this.isCHLicense) {
      return 'col-10';
    }
    return 'col-12';
  }

  ngOnInit() {
    this.closeoutFacade.DirectLaborTotalsShow(false);
    this.closeoutFacade.onShowLaborLanding.pipe(takeWhile(() => this.alive)).subscribe((landedLabor) => {
      this.isLaborLanded = landedLabor;
      if (this.isLaborLanded) {
        this.directLaborMenuVisible = true;
        this.crewRateVisible = false;

        this.indirectLaborMenuVisible = true;
        this.indirectLaborVisible = false;

        this.breakdownLaborMenuVisible = true;
        this.breakMasterVisible = false;

        this.returnToLaborVisible = false;
      }
    });
    this.checkShowIndirectLaborTotals();

    if (this.subSection) {
      switch (this.subSection) {
        case 'DirectLabor':
          this.setVisibility('mep-crewrate');
          break;
        case 'BreakdownFactoring':
          this.setVisibility('mep-breakmaster');
          break;
        case 'IndirectLabor':
          this.setVisibility('mep-indirectlabor');
          break;
      }
    }
    this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      this.estimateId = selectedEstimate.id;
    });
  }

  checkShowIndirectLaborTotals() {
    this.closeoutFacade.onShowDirectLaborTotals.pipe(takeWhile(() => this.alive)).subscribe((showDirectLabTots) => {
      //this.showDirectLaborTotal = showDirectLabTots;
      if (showDirectLabTots) {
        this.directLaborMenuVisible = true;
        this.crewRateVisible = false;

        this.indirectLaborMenuVisible = true;
        this.indirectLaborVisible = false;

        this.breakdownLaborMenuVisible = true;
        this.breakMasterVisible = false;

        this.returnToLaborVisible = false;
      }
    });
  }

  setVisibility(component) {
    this.closeoutFacade.DirectLaborTotalsShow(false);
    switch (component) {
      case 'mep-crewrate': {
        // changes the route without moving from the current view or
        // triggering a navigation event
        this._router.navigate([], {
          relativeTo: this._router.url as any,
          queryParams: {
            laborChild: 'directLabor',
          },
          queryParamsHandling: 'merge',
          // preserve the existing query params in the route
          skipLocationChange: true,
          // do not trigger navigation
        });
        this.directLaborMenuVisible = false;
        this.crewRateVisible = true;

        this.indirectLaborMenuVisible = false;
        this.indirectLaborVisible = false;

        this.breakdownLaborMenuVisible = false;
        this.breakMasterVisible = false;

        this.returnToLaborVisible = true;

        this.updateFooterNav.emit('mep-crewrate');
        this.estimateVersion2
          ? this.closeoutFacade.sectionStartedUsingLineItemData(LaborSection.Direct, this.estimateId)
          : this.closeoutFacade.sectionStarted(LaborSection.Direct);
        break;
      }
      case 'mep-indirectlabor': {
        this._router.navigate([], {
          relativeTo: this._router.url as any,
          queryParams: {
            laborChild: 'indirectLabor',
          },
          queryParamsHandling: 'merge',
          skipLocationChange: true,
        });

        this.directLaborMenuVisible = false;
        this.crewRateVisible = false;

        this.indirectLaborMenuVisible = false;
        this.indirectLaborVisible = true;

        this.breakdownLaborMenuVisible = false;
        this.breakMasterVisible = false;

        this.returnToLaborVisible = true;

        this.updateFooterNav.emit('mep-indirectlabor');
        this.estimateVersion2
          ? this.closeoutFacade.sectionStartedUsingLineItemData(LaborSection.Indirect, this.estimateId)
          : this.closeoutFacade.sectionStarted(LaborSection.Indirect);
        break;
      }
      case 'mep-breakmaster': {
        this._router.navigate([], {
          relativeTo: this._router.url as any,
          queryParams: {
            laborChild: 'breakdownFactoring',
          },
          queryParamsHandling: 'merge',
          skipLocationChange: true,
        });

        this.crewRateVisible = false;
        this.directLaborMenuVisible = false;

        this.indirectLaborMenuVisible = false;
        this.indirectLaborVisible = false;

        this.breakdownLaborMenuVisible = false;
        this.breakMasterVisible = true;

        this.returnToLaborVisible = true;

        this.updateFooterNav.emit('mep-breakmaster');
        this.estimateVersion2
          ? this.closeoutFacade.sectionStartedUsingLineItemData(LaborSection.Breakdown, this.estimateId)
          : this.closeoutFacade.sectionStarted(LaborSection.Breakdown);
        break;
      }
      case 'mep-labor': {
        this._router.navigate([], {
          relativeTo: this._router.url as any,
          queryParams: {
            laborChild: null,
          },
          queryParamsHandling: 'merge',
          skipLocationChange: true,
        });
        this.directLaborMenuVisible = true;
        this.crewRateVisible = false;

        this.indirectLaborMenuVisible = true;
        this.indirectLaborVisible = false;

        this.breakdownLaborMenuVisible = true;
        this.breakMasterVisible = false;

        this.returnToLaborVisible = false;
        break;
      }
    }
  }

  onUpdateFooterNav(e) {
    this.updateFooterNav.emit(e);
  }

  onSaveLabor(e: LaborPayloadModel) {
    this.saveLabor.emit(e);
  }

  roundTo(n, digits) {
    let negative = false;
    if (!digits) {
      digits = 0;
    }
    if (n < 0) {
      negative = true;
      n = n * -1;
    }
    const multiplicator = Math.pow(10, digits);
    n = parseFloat((n * multiplicator).toFixed(11));
    n = (Math.round(n) / multiplicator).toFixed(3);
    if (negative) {
      n = (n * -1).toFixed(3);
    }
    return n;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
