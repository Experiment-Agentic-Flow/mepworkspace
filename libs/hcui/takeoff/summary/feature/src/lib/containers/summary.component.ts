import { Component, Signal, ViewChild } from '@angular/core';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { BehaviorSubject, Observable, Subject, combineLatest, map, takeUntil } from 'rxjs';
import {
  BomTransferService,
  CreateBomRequest,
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
import { TranslocoService } from '@ngneat/transloco';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DialogRef, DialogService } from '@ngneat/dialog';
import { SendToProcurementComponent } from '../components/send-to-procurement/send-to-procurement.component';
import { MepProgressDialogComponent } from '@hcworkspace/shared/user-interface/mep-progress-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DxFileUploaderComponent } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../summary-flags';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss'],
})
export class SummaryComponent implements CanComponentDeactivate {
  sendBomHidden$ = new BehaviorSubject(false);
  sendSX20BomHidden$ = new BehaviorSubject(false);
  updatePricesHidden$ = new BehaviorSubject(false);
  isGridEmpty$ = new BehaviorSubject(true);
  cannotDeactivate = false;
  toolbarItems = [];
  estimateId: string;
  estimateName: string;
  projectName: string;
  pricingUpdateStatus$ = new BehaviorSubject({ progress: 0, progressText: '' });
  progressDialogRef: DialogRef;

  private unsubscribe$ = new Subject<void>();
  private featureTruEstDevTopazPriceUpdateMock = false;
  private featureCalculationsStateMachine = false;
  private manufacturerPriceUpdateId: string;
  private readonly cxProcurementStatus: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_CX_Procurement)
  private readonly featureSX10Procurement: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_SX10NA)

  @ViewChild(DxFileUploaderComponent, { static: true }) fileUploader: DxFileUploaderComponent;

  constructor(
    private summaryFacade: SummaryFacade,
    private dialogService: MepDialogService,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private dialog: DialogService,
    private procurementService: ProcurementService,
    private bomTransferService: BomTransferService,
    private toastService: MepToastService,
    private manufacturerPriceUpdateFacade: ManufacturerPriceUpdateFacade,
    private manufacturerPriceUpdateService: ManufacturerPriceUpdateService,
    private featureFlagsApi: FeatureFlagsApi, 
    private projectsFacade: ProjectsFacade
  ) {
      this.stateService.selectedEstimate$.pipe(takeUntilDestroyed())
        .subscribe((selectedEstimate) => {
          const selectedEstimateIndustry = selectedEstimate.industry;
          const selectedEstimateRegion = selectedEstimate.region as Discriminator;

          this.estimateId = selectedEstimate.id;
          this.estimateName = selectedEstimate.name;
          //HON-29251 - SX1.0 FF
          this.setSendBomButtonState(selectedEstimateRegion, this.featureSX10Procurement());
          this.setSX20SendBomButtonState(selectedEstimateIndustry, selectedEstimateRegion, this.cxProcurementStatus());

          this.setUpdatePricesButtonState(selectedEstimateIndustry, selectedEstimateRegion);
        }
      );

      this.projectsFacade.selectedProject$.pipe(takeUntilDestroyed()).subscribe((selectedProject) => {
        this.projectName = selectedProject.name || null;
      });

      this.featureFlagsApi.featureTruEstDevTopazPriceUpdateMock$
        .pipe(takeUntilDestroyed())
        .subscribe((featureTruEstDevTopazPriceUpdateMock) => {
          this.featureTruEstDevTopazPriceUpdateMock = featureTruEstDevTopazPriceUpdateMock;
      });

      this.featureFlagsApi.featureCalculationsStateMachine$
        .pipe(takeUntilDestroyed())
        .subscribe((calculationsStateMachine) => {
          this.featureCalculationsStateMachine = calculationsStateMachine;
      });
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
    selectedEstimateRegion: Discriminator,
    sx10Enabled: boolean
  ) {
    if (
      (selectedEstimateRegion === Discriminator.US || selectedEstimateRegion === Discriminator.CA) && sx10Enabled === true) {
      this.sendBomHidden$.next(false);
    } else {
      this.sendBomHidden$.next(true);
    }
  }

  private setSX20SendBomButtonState(
    selectedEstimateIndustry: DiscriminatorIndustry,
    selectedEstimateRegion: Discriminator,
    cxProcurementStatus: boolean
  ) {
    if (
      (selectedEstimateRegion === Discriminator.US || selectedEstimateRegion === Discriminator.CA) &&
      selectedEstimateIndustry === DiscriminatorIndustry.Electrical &&
      cxProcurementStatus === true
    ) {
      // HON-29251 - SX1.0 FF - If both SX1.0 and SX2.0 buttons are visible hide the latter
      this.sendSX20BomHidden$.next(!this.sendBomHidden$.value);
    } else {
      this.sendSX20BomHidden$.next(true);
    }
  }

  private setUpdatePricesButtonState(
    selectedEstimateIndustry: DiscriminatorIndustry,
    selectedEstimateRegion: Discriminator
  ) {
    if (
      ((selectedEstimateRegion === Discriminator.US || selectedEstimateRegion === Discriminator.CA) &&
        (selectedEstimateIndustry === DiscriminatorIndustry.Electrical ||
          selectedEstimateIndustry === DiscriminatorIndustry.Mechanical)) ||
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
          this.onSendToSX10BomButtonClicked();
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
        id: 'sendBomSX20ButtonToolbarItem',
        itemClicked: () => {
          this.onSendToSX20BomButtonClicked();
        },
        iconOnly: false,
        text: this.translocoService.translate('summaryFeature.sendBomText'),
        templateCssClass: 'theme-button-secondary btn-sm',
        hideItem$: this.sendSX20BomHidden$,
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

  onSendToSX10BomButtonClicked() {
    const createBomRequest: CreateBomRequest = {
      estimateId: this.estimateId,
      estimateName: this.estimateName,
      projectName: this.projectName,
    };
    this.bomTransferService.createBom(createBomRequest).subscribe({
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

  onSendToSX20BomButtonClicked() {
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
