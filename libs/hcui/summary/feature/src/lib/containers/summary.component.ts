import { Component, ChangeDetectorRef } from '@angular/core';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { BehaviorSubject, Observable, Subject, combineLatest, map, of, switchMap, takeWhile } from 'rxjs';
import { ProcurementService, StateService, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import {
  MEPToolbarItem,
  createToolbarItem,
  defaultCustomButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DialogService } from '@ngneat/dialog';
import { SendToProcurementComponent } from '../components/send-to-procurement/send-to-procurement.component';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss'],
})
export class SummaryComponent implements CanComponentDeactivate {
  sendBomHidden$ = new BehaviorSubject(false);
  disableSendBom$ = new BehaviorSubject(true);
  updatePricesHidden$ = new BehaviorSubject(false);
  disableUpdatePrices$ = new BehaviorSubject(true);
  isAlive = true;
  cannotDeactivate = false;
  isBusy = false;
  toolbarItems = [];
  estimateId: string;
  estimateName: string;

  constructor(
    private summaryFacade: SummaryFacade,
    private dialogService: MepDialogService,
    private stateService: StateService,
    private licenseFacade: LicenseFacade,
    private translocoService: TranslocoService,
    private dialog: DialogService,
    private procurementService: ProcurementService,
    private toastService: ToastService,
    private cd: ChangeDetectorRef
  ) {
    combineLatest([
      this.stateService.selectedEstimate$,
      this.licenseFacade.featureProcurement$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.featureTruEstDevTopazPriceUpdate$,
    ])
      .pipe(takeUntilDestroyed())
      .subscribe(
        ([selectedEstimate, cxProcurementStatus, devTopazDiscoveryNAMechStatus, devTopazDiscoveryPriceUpdate]) => {
          const selectedEstimateIndustry = selectedEstimate.industry;
          const selectedEstimateRegion = selectedEstimate.region as Discriminator;

          this.estimateId = selectedEstimate.id;
          this.estimateName = selectedEstimate.name;

          this.setSendBomButtonState(selectedEstimateIndustry, selectedEstimateRegion, cxProcurementStatus);
          this.setUpdatePricesButtonState(
            selectedEstimateIndustry,
            selectedEstimateRegion,
            devTopazDiscoveryNAMechStatus,
            devTopazDiscoveryPriceUpdate
          );
        }
      );
  }

  onGridSelectionChanged(event: boolean) {
    this.disableSendBom$.next(!event);
  }

  onGridEmptyStatusCheck(event: boolean) {
    this.disableUpdatePrices$.next(event);
  }

  onEmptyValueChanged(property: keyof EstimateLineItem) {
    switch (property) {
      case 'netPrice':
      case 'labor':
      case 'discountMultiplier':
        this.summaryFacade.loadSummaryNotifications();
    }
  }

  onQuoteContactFormChanged(event) {
    this.cannotDeactivate = event;
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    if (!this.cannotDeactivate) {
      return true;
    }
    const navigateAway$: Subject<boolean> = new Subject<boolean>();
    this.dialogService.quitCreatingConfirmation().afterClosed$.subscribe((dialogResult: any) => {
      navigateAway$.next(dialogResult);
    });
    return navigateAway$;
  }

  private setSendBomButtonState(
    selectedEstimateIndustry: DiscriminatorIndustry,
    selectedEstimateRegion: Discriminator,
    cxProcurementStatus: boolean
  ) {
    if (
      selectedEstimateRegion === Discriminator.US &&
      selectedEstimateIndustry === DiscriminatorIndustry.Electrical &&
      cxProcurementStatus === true
    ) {
      this.sendBomHidden$.next(false);
    } else {
      this.sendBomHidden$.next(true);
    }
  }

  private setUpdatePricesButtonState(
    selectedEstimateIndustry: DiscriminatorIndustry,
    selectedEstimateRegion: Discriminator,
    devTopazDiscoveryNAMechStatus: boolean,
    devTopazDiscoveryPriceUpdate: boolean
  ) {
    if (devTopazDiscoveryPriceUpdate === false) {
      this.updatePricesHidden$.next(true);
      return;
    }
    if (
      ((selectedEstimateRegion === Discriminator.US || selectedEstimateRegion === Discriminator.CA) &&
        (selectedEstimateIndustry === DiscriminatorIndustry.Electrical ||
          (devTopazDiscoveryNAMechStatus === true && selectedEstimateIndustry === DiscriminatorIndustry.Mechanical))) ||
      (selectedEstimateRegion === Discriminator.UK &&
        (selectedEstimateIndustry === DiscriminatorIndustry.Electrical ||
          selectedEstimateIndustry === DiscriminatorIndustry.Mechanical))
    ) {
      this.updatePricesHidden$.next(false);
    } else {
      this.updatePricesHidden$.next(true);
    }
  }

  private setupToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCustomButtonToolbarItem,
        id: 'sendBomButtonToolbarItem',
        itemClicked: () => {
          this.onSendToBomButtonClicked();
        },
        iconOnly: false,
        text: this.translocoService.translate('summaryFeature.sendBomText'),
        templateCssClass: 'theme-button-secondary btn-sm',
        hideItem$: of(false),
        disableItem$: this.disableSendBom$,
        tooltipText: this.translocoService.translate('summaryFeature.sendBomTooltip'),
      }),
      createToolbarItem({
        ...defaultCustomButtonToolbarItem,
        id: 'updatePricesButtonToolbarItem',
        iconOnly: false,
        text: this.translocoService.translate('summaryFeature.updatePricesText'),
        templateCssClass: 'theme-button-secondary btn-sm ticons ticons-autorenew',
        hideItem$: this.updatePricesHidden$,
        disableItem$: this.disableUpdatePrices$,
        tooltipText: this.translocoService.translate('summaryFeature.updatePricesTooltip'),
      }),
    ] as MEPToolbarItem[];
  }

  onSendToBomButtonClicked() {
    const dialog = this.dialog.open(SendToProcurementComponent, {
      width: 350,
      closeButton: false,
      enableClose: false,
      windowClass: 'select-project-dialog',
    });
    dialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.toggleBusySpinner(true);

        this.procurementService
          .publishItemsForContentProcurement(dialogResult.projectId, this.estimateId, this.estimateName)
          .subscribe({
            next: () => {
              this.toastService.success(
                this.translocoService.translate('newSummary.contentProcurement.publishItemsSuccessMessage')
              );
              this.toggleBusySpinner(false);
            },
            error: () => {
              this.toastService.error(
                this.translocoService.translate('newSummary.contentProcurement.publishItemsFailedMessage')
              );
              this.toggleBusySpinner(false);
            },
          });
      }
    });
  }

  private toggleBusySpinner(isBusy: boolean) {
    this.isBusy = isBusy;
    this.cd.markForCheck();
  }

  ngOnInit() {
    this.setupToolbarItems();
    this.summaryFacade.loadSummaryNotifications();
  }
}
