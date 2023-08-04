import { CreateBomComponent } from './../create-bom/create-bom.component';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ViewChild, Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { CreateBomSignalRReceiverService, SxuiProjectsEffects, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import * as $ from 'jquery';
import { Subject, Subscription, BehaviorSubject, Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { BomListGridColumnDefinition } from './configuration/bom-list-grid-column-definition';
import { BomListGridConfig } from './configuration/bom-list-grid-config';
import { RowDblClickEvent } from 'devextreme/ui/data_grid';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { DialogRef, DialogService } from '@ngneat/dialog';
import { StateService } from '../../application-services/state.service';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Component({
  selector: 'mep-sxui-bom-list-grid',
  templateUrl: './bom-list-grid.component.html',
  styleUrls: ['./bom-list-grid.component.scss'],
  providers: [BomListGridConfig, BomListGridColumnDefinition],
})
export class BomListGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Output() bomDblClick = new EventEmitter<BomModel>();
  
  private readonly bomListGridTranslationKey = 'procurementProjects.projectDetails.bomListGrid';
  private unsubscribe$ : Subject<void>;
  gridOptions: MEPGridOptions;
  public dialogRef: DialogRef;
  private isCreateBomEnabled: boolean;
  isBusy$ = new BehaviorSubject<boolean>(false);

  constructor(
    private gridConfig: BomListGridConfig,
    private translocoService: TranslocoService,
    private sxuiProjectsFacade: SxuiProjectsFacade,
    private dialog: DialogService,
    private stateService: StateService,
    private signalRService: CreateBomSignalRReceiverService,
    public projectsFacade: SxuiProjectsFacade,
    public projetsEffects: SxuiProjectsEffects,
    private toastService: ToastService
  ) {
 }

  ngOnInit(): void {
    this.unsubscribe$ = new Subject<void>()
    this.setupGridOptions();
    this.setupDatasource();
    this.stateService.isCreateBomEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((enabled) => {
      this.isCreateBomEnabled = enabled;
    });
    if(this.isCreateBomEnabled){
      this.setupToolbarOptions();
      this.signalRService.createBomSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((val) => {
        if (val) {
          this.projectsFacade.loadBoms(this.projetsEffects.currentProjectId);
          this.isBusy$.next(false);
          this.closeDialog();
          this.toastService.success(`${this.translocoService.translate(
            'procurementProjects.createBomDialog.uploadComplete'
          )}`);
          }
      });
      this.projectsFacade.isBomDefinitionFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe((result => {
        this.isBusy$.next(false);
        console.log(result.errorMessage)
        this.toastService.error(`${this.translocoService.translate(
          'procurementProjects.createBomDialog.uploadError'
        )}`);
      }));
      this.signalRService.createBomFailed$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
        if (value !== undefined) {
          console.log(value);
          this.isBusy$.next(false);
          this.closeDialog();
          this.toastService.error(`${this.translocoService.translate(
            'procurementProjects.createBomDialog.processError'
          )}`);  
        }
      });        
      this.isBusy$ = this.signalRService.bomResultReceivingSubject;
    }
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.noDataText = `${this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.noData')}`

    this.gridOptions.onRowDblClick = (e) => this.onBomRowDblClick(e);
  }

  setupDatasource(): void {
    this.sxuiProjectsFacade.boms$.pipe(takeUntil(this.unsubscribe$)).subscribe((boms) => {
      this.gridOptions.dataSource = boms;
    });
  }

  setupToolbarOptions(): void{
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'createNewBom',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translate(`${this.bomListGridTranslationKey}.createNewBom`),
        itemClicked: () => {
          this.onCreateNewBomClicked();
        }
      }

    ]
  }

  onCreateNewBomClicked(): void{
    this.dialog.open(CreateBomComponent, { closeButton: false, enableClose: false });
  }

  private onBomRowDblClick(e: RowDblClickEvent<BomModel>) {
    this.bomDblClick.emit(e.data);
  }

  public closeDialog() {
    this.dialogRef?.close();
  }

  ngOnDestroy(): void {
    this.closeDialog();
    this.isBusy$.next(false);
    this.unsubscribe$.next();
  }
}
