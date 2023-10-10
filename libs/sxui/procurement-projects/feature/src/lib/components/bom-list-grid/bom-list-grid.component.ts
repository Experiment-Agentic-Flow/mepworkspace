import { CreateBomComponent } from './../create-bom/create-bom.component';
import {
  defaultCustomButtonToolbarItem,
  defaultDeleteToolbarItem
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Component, ComponentRef, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import {
  CreateBomSignalRReceiverService,
  SxuiProjectsEffects,
  SxuiProjectsFacade
} from '@hcworkspace/sxui/procurement-projects/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';

import { BomListGridColumnDefinition } from './configuration/bom-list-grid-column-definition';
import { BomListGridConfig } from './configuration/bom-list-grid-config';
import { RowDblClickEvent } from 'devextreme/ui/data_grid';
import { BomLineResponse, BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { DialogRef, DialogService } from '@ngneat/dialog';
import { StateService } from '../../application-services/state.service';
import { Router } from '@angular/router';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-sxui-bom-list-grid',
  templateUrl: './bom-list-grid.component.html',
  styleUrls: ['./bom-list-grid.component.scss'],
  providers: [BomListGridConfig, BomListGridColumnDefinition],
})
export class BomListGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Output() bomDblClick = new EventEmitter<BomModel>();
  gridOptions: MEPGridOptions;
  public dialogRef: DialogRef<any, any, ComponentRef<CreateBomComponent>>;
  toolbarDeleteItemDisabled$ = new BehaviorSubject(true);
  deleteTooltipText$ = new BehaviorSubject('');
  isLoading: boolean;
  selectedBom: BomModel;
  readonly bomListGridTranslationKey = 'procurementProjects.projectDetails.bomListGrid';
  private unsubscribe$: Subject<void>;
  private isCreateBomEnabled: boolean;
  private selectedProjectId: string;

  constructor(
    private gridConfig: BomListGridConfig,
    private translocoService: TranslocoService,
    private sxuiProjectsFacade: SxuiProjectsFacade,
    private dialog: DialogService,
    private dialogService: MepDialogService,
    private stateService: StateService,
    private signalRService: CreateBomSignalRReceiverService,
    public projectsFacade: SxuiProjectsFacade,
    public projetsEffects: SxuiProjectsEffects,
    private toastService: MepToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.unsubscribe$ = new Subject<void>();
    this.setupGridOptions();
    this.setupDatasource();
    this.stateService.isCreateBomEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((enabled) => {
      this.isCreateBomEnabled = enabled;
    });
    if (this.isCreateBomEnabled) {
      this.setupToolbarOptions();
      this.signalRService.createBomSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((val) => {
        if (val) {
          this.signalRService.createBomRequest.next(undefined);

          if (this.dialogRef?.ref?.instance?.showSpinner) {
            this.dialogRef.ref.instance.showSpinner = false;
          }

          this.closeDialog();
          this.toastService.success(
            `${this.translocoService.translate('procurementProjects.createBomDialog.uploadComplete')}`
          );
          this.navigateToBOM(val);
        }
      });

      this.signalRService.createBomFailed$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
        if (value !== undefined) {
          if (this.dialogRef?.ref?.instance?.showSpinner) {
            this.dialogRef.ref.instance.showSpinner = false;
          }

          this.toastService.error(
            `${this.translocoService.translate('procurementProjects.createBomDialog.processError')}`
          );
        }
      });
    }

    this.projectsFacade.isBomAssociatedWithOrder$.pipe(takeUntil(this.unsubscribe$)).subscribe(({ hasOrders }) => {
      this.isLoading = false;

      if (hasOrders) {
        this.displayDeleteWarningDialog();
      } else {
        this.displayDeleteDialog()
          .afterClosed$.pipe(takeUntil(this.unsubscribe$))
          .subscribe((confirmed) => {
            if (confirmed) {
              this.projectsFacade.deleteBom(this.selectedBom.id);
              this.isLoading = true;
            }
          });
      }
    });
    this.onDeleteBomSuccess();

    this.projectsFacade.selectedProjectId$.pipe(take(1)).subscribe((selectedProjectId) => {
      this.selectedProjectId = selectedProjectId;
      console.log(selectedProjectId);
    });
  }

  onDeleteBomSuccess(): void {
    this.projectsFacade.isDeleteBomSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.deleteBomFromGrid();
    });
  }

  deleteBomFromGrid(): void {
    this.projectsFacade.loadBoms(this.selectedProjectId);

    this.mepGrid.dxGrid?.instance.refresh(true);

    this.toastService.success(
      this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBOMSuccessMessage`)
    );
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.noDataText = `${this.translocoService.translate(
      'procurementProjects.projectDetails.bomListGrid.noData'
    )}`;

    this.gridOptions.onRowDblClick = (e) => this.onBomRowDblClick(e);
  }

  setupDatasource(): void {
    this.sxuiProjectsFacade.boms$.pipe(takeUntil(this.unsubscribe$)).subscribe((boms) => {
      this.gridOptions.dataSource = boms;
      this.isLoading = false;
    });
  }

  setupToolbarOptions(): void {
    this.deleteTooltipText$.next(
      this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBomSelectRow`)
    );
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        hideItem$: of(false),
        disableItem$: this.toolbarDeleteItemDisabled$,
        itemClicked: () => this.checkBomAssociationWithOrders(),
        tooltipText$: this.deleteTooltipText$,
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'createNewBom',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translate(`${this.bomListGridTranslationKey}.createNewBom`),
        itemClicked: () => {
          this.onCreateNewBomClicked();
        },
      },
    ];
  }

  checkBomAssociationWithOrders(): void {
    this.loadAllBomLines(this.selectedBom?.id).then((bomLines) => {
      const isBomHasAssociatedOrders =
        bomLines.length && bomLines?.some((item) => item.orderLines.length >= 1);

      if (isBomHasAssociatedOrders) {
        this.displayDeleteWarningDialog();
      } else {
        this.displayDeleteDialog()
          .afterClosed$.pipe(takeUntil(this.unsubscribe$))
          .subscribe((confirmed) => {
            if (confirmed) {
              this.projectsFacade.deleteBom(this.selectedBom.id);
              this.isLoading = true;
            }
          });
      }
    }).finally(() =>  this.isLoading = false)
  }

  async loadAllBomLines(bomId: string): Promise<BomLineResponse[]> {
    this.isLoading = true;

    let bomLines: BomLineResponse[] = [];

    const response = await this.loadBomLinesByBomId(bomId);
    bomLines = [...response.bomLines];

    for (let index = 2; index <= response.totalPages; index++) {
      this.isLoading = true;
      const nextPageResponse = await this.loadBomLinesByBomId(bomId, index);
      bomLines = bomLines.concat(nextPageResponse.bomLines);
    }

    return bomLines;
  }

  async loadBomLinesByBomId(
    bomId: string,
    pageNumber = 1,
    pageSize = 100
  ): Promise<{ bomLines: BomLineResponse[]; totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadBomLines(bomId, pageNumber, pageSize);
      this.projectsFacade.bomLines$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if (response && response.items) {
          resolve({ bomLines: response.items, totalPages: response.totalPages });
        }
      });
    });
  }

  navigateToBOM(id: string) {
    this.router.navigate([`/bom/${id}`]);
  }

  onCreateNewBomClicked(): void {
    this.dialogRef = this.dialog.open(CreateBomComponent, { closeButton: false, enableClose: false }) as DialogRef<
      any,
      any,
      ComponentRef<CreateBomComponent>
    >;
  }

  public closeDialog() {
    this.dialogRef?.close();
  }

  reloadGridOnDelete(): void {
    this.projectsFacade.loadBoms(this.selectedProjectId);

    this.mepGrid.dxGrid?.instance.refresh(true);

    this.toastService.success(
      this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBOMSuccessMessage`)
    );
  }

  displayDeleteDialog() {
    const title = this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBom`);
    const message = this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBomPermanently`);
    const dialogOptions = createDialogOptions({
      title: title,
      message: message,
      primaryButtonText: this.translocoService.translate(`${this.bomListGridTranslationKey}.yesDelete`),
      secondaryButtonText: this.translocoService.translate(`${this.bomListGridTranslationKey}.cancel`),
      dialogWidth: '307px',
    });

    return this.dialogService.customDialog(dialogOptions);
  }

  displayDeleteWarningDialog() {
    const title = this.translocoService.translate(`${this.bomListGridTranslationKey}.cannotDeleteBOM`);
    const message = this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBomWarning`);
    const dialogOptions = createDialogOptions({
      title: title,
      message: message,
      secondaryButtonText: this.translocoService.translate(`${this.bomListGridTranslationKey}.close`),
      dialogWidth: '307px',
    });

    return this.dialogService.customDialog(dialogOptions);
  }

  onRowSelect(bom: BomModel[]): void {
    this.toolbarDeleteItemDisabled$.next(false);
    this.deleteTooltipText$.next(
      this.translocoService.translate(`${this.bomListGridTranslationKey}.deleteBomTooltipText`)
    );
    this.selectedBom = bom[0];
  }

  ngOnDestroy(): void {
    this.dialog.closeAll()
    this.unsubscribe$.next();
  }

  private onBomRowDblClick(e: RowDblClickEvent<BomModel>) {
    this.bomDblClick.emit(e.data);
  }
}
