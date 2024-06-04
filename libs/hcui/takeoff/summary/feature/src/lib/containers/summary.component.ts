import { Component, ViewChild } from '@angular/core';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { BehaviorSubject, Observable, Subject, combineLatest, map, takeUntil } from 'rxjs';
import {
  EstimateLineItemSummaryService,
  ManufacturerPriceUpdateFacade,
  ManufacturerPriceUpdateService,
  ManufacturerPriceUpdateStatus,
  ProcurementService,
  StateService,
  SummaryFacade,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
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
import { DialogRef, DialogService } from '@ngneat/dialog';
import { SendToProcurementComponent } from '../components/send-to-procurement/send-to-procurement.component';
import { MepProgressDialogComponent } from '@hcworkspace/shared/user-interface/mep-progress-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DxFileUploaderComponent } from 'devextreme-angular';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss'],
})
export class SummaryComponent implements CanComponentDeactivate {
  sendBomHidden$ = new BehaviorSubject(false);
  updatePricesHidden$ = new BehaviorSubject(false);
  isGridEmpty$ = new BehaviorSubject(true);
  cannotDeactivate = false;
  toolbarItems = [];
  estimateId: string;
  estimateName: string;
  pricingUpdateStatus$ = new BehaviorSubject({ progress: 0, progressText: '' });
  progressDialogRef: DialogRef;

  private unsubscribe$ = new Subject<void>();
  private featureTruEstDevTopazPriceUpdateMock = false;
  private featureCalculationsStateMachine = false;
  private manufacturerPriceUpdateId: string;

  @ViewChild(DxFileUploaderComponent, { static: true }) fileUploader: DxFileUploaderComponent;

  constructor(
    private summaryFacade: SummaryFacade,
    private dialogService: MepDialogService,
    private stateService: StateService,
    private licenseFacade: LicenseFacade,
    private translocoService: TranslocoService,
    private dialog: DialogService,
    private procurementService: ProcurementService,
    private toastService: MepToastService,
    private manufacturerPriceUpdateFacade: ManufacturerPriceUpdateFacade,
    private manufacturerPriceUpdateService: ManufacturerPriceUpdateService
  ) {
    combineLatest([
      this.stateService.selectedEstimate$,
      this.licenseFacade.featureProcurement$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.featureTruEstDevTopazPriceUpdateMock$,
      this.licenseFacade.featureCalculationsStateMachine$,
    ])
      .pipe(takeUntilDestroyed())
      .subscribe(
        ([
          selectedEstimate,
          cxProcurementStatus,
          devTopazDiscoveryNAMechStatus,
          featureTruEstDevTopazPriceUpdateMock,
          calculationsStateMachine,
        ]) => {
          const selectedEstimateIndustry = selectedEstimate.industry;
          const selectedEstimateRegion = selectedEstimate.region as Discriminator;

          this.estimateId = selectedEstimate.id;
          this.estimateName = selectedEstimate.name;
          this.featureTruEstDevTopazPriceUpdateMock = featureTruEstDevTopazPriceUpdateMock;
          this.featureCalculationsStateMachine = calculationsStateMachine;

          this.setSendBomButtonState(selectedEstimateIndustry, selectedEstimateRegion, cxProcurementStatus);
          this.setUpdatePricesButtonState(
            selectedEstimateIndustry,
            selectedEstimateRegion,
            devTopazDiscoveryNAMechStatus
          );
        }
      );
  }

  onGridEmptyStatusCheck(event: boolean) {
    this.isGridEmpty$.next(event);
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
      (selectedEstimateRegion === Discriminator.US || selectedEstimateRegion === Discriminator.CA) &&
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
    devTopazDiscoveryNAMechStatus: boolean
  ) {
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
        hideItem$: this.sendBomHidden$,
        disableItem$: this.isGridEmpty$,
        tooltipText$: this.isGridEmpty$.asObservable().pipe(
          map((isGridEmpty) => {
            return this.translocoService.translate(
              isGridEmpty === true ? 'summaryFeature.sendBomTooltip' : 'summaryFeature.sendBomText'
            );
          })
        ),
      }),
      createToolbarItem({
        ...defaultCustomButtonToolbarItem,
        id: 'updatePricesButtonToolbarItem',
        itemClicked: () => {
          this.onUpdatePricesButtonClicked();
        },
        iconOnly: false,
        text: this.translocoService.translate('summaryFeature.updatePricesText'),
        templateCssClass: 'theme-button-secondary btn-sm ticons ticons-autorenew',
        hideItem$: this.updatePricesHidden$,
        disableItem$: this.isGridEmpty$,
        tooltipText$: this.isGridEmpty$.asObservable().pipe(
          map((isGridEmpty) => {
            return this.translocoService.translate(
              isGridEmpty === true ? 'summaryFeature.updatePricesTooltip' : 'summaryFeature.updatePricesText'
            );
          })
        ),
      }),
      createToolbarItem({
        ...defaultCustomButtonToolbarItem,
        id: 'uploadManufacturerPricesButton',
        hideItem$: this.updatePricesHidden$.pipe(map((hidden) => hidden || !this.featureTruEstDevTopazPriceUpdateMock)),
        tooltipText: 'Upload Manufacturer Updated prices file',
        templateCssClass: 'ticons ticons-file_upload',
        iconOnly: true,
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
        this.procurementService
          .publishItemsForContentProcurement(dialogResult.projectId, this.estimateId, this.estimateName)
          .subscribe({
            next: () => {
              this.toastService.success(
                this.translocoService.translate('newSummary.contentProcurement.publishItemsSuccessMessage')
              );
            },
            error: () => {
              this.toastService.error(
                this.translocoService.translate('newSummary.contentProcurement.publishItemsFailedMessage')
              );
            },
          });
      }
    });
  }

  onUpdatePricesButtonClicked() {
    if (this.featureCalculationsStateMachine) {
      this.manufacturerPriceUpdateFacade.applyManufacturerPriceUpdates(
        this.manufacturerPriceUpdateId,
        this.estimateId,
        Guid.create().toString()
      );
      return;
    }

    this.manufacturerPriceUpdateFacade.manufacturerPricingUpdate(
      this.manufacturerPriceUpdateId,
      this.estimateId,
      this.featureTruEstDevTopazPriceUpdateMock
    );
    this.progressDialogRef = this.dialog.open(MepProgressDialogComponent, {
      closeButton: false,
      enableClose: false,
      data: {
        title: this.translocoService.translate('summaryFeature.updatePricesText'),
        progressStatus$: this.pricingUpdateStatus$,
      },
    });
  }

  ngOnInit() {
    this.manufacturerPriceUpdateId = Guid.create().toString();
    this.setupToolbarItems();
    this.summaryFacade.loadSummaryNotifications();
    this.manufacturerPriceUpdateFacade.createManufacturerPriceUpdateConnection(this.manufacturerPriceUpdateId);
    this.manufacturerPriceUpdateFacade.pricingUpdateStatus$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((pricingUpdateStatus: { progress: number; progressText: string }) => {
        this.managePricingUpdateStatus(pricingUpdateStatus);
      });
  }

  private managePricingUpdateStatus(pricingUpdateStatus: { progress: number; progressText: string }) {
    const progressTextTranslated = pricingUpdateStatus?.progressText
      ? this.translocoService.translate(`summaryFeature.${pricingUpdateStatus.progressText}`)
      : pricingUpdateStatus?.progressText;
    this.pricingUpdateStatus$.next({
      progress: pricingUpdateStatus?.progress,
      progressText: progressTextTranslated,
    });
    if (pricingUpdateStatus?.progress === 100) {
      this.progressDialogRef?.close();
      this.toastService.success(
        this.translocoService.translate(`summaryFeature.${ManufacturerPriceUpdateStatus.PricingUpdateCompleted}`)
      );
    }
    if (pricingUpdateStatus?.progressText === ManufacturerPriceUpdateStatus.PricingUpdateFailed) {
      this.progressDialogRef?.close();
      this.toastService.error(
        this.translocoService.translate(`summaryFeature.${ManufacturerPriceUpdateStatus.PricingUpdateFailed}`)
      );
    }
  }

  async uploadFile(e) {
    if (e.value.length === 0) return;

    const file = e.value[0];
    const text = await file.text();
    this.fileUploader.instance.reset();

    this.manufacturerPriceUpdateService.updateManufacturerPrices(JSON.parse(text)).subscribe({
      next: () => {
        this.toastService.success('Manufacturer prices uploaded successfully');
      },
      error: () => {
        this.toastService.error('Manufacturer prices upload failed');
      },
    });
  }

  ngOnDestroy(): void {
    this.manufacturerPriceUpdateFacade.disconnectManufacturerPriceUpdate(this.manufacturerPriceUpdateId);
    this.unsubscribe$.next();
  }
}
