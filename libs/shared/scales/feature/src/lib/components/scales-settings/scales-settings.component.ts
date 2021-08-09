import { Component, OnInit, ViewChild } from '@angular/core';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { ScalesSettingsGridConfig } from './configuration/scales-settings-grid.config';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { Scale } from '@hcworkspace/data-models/estimate-models';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
@Component({
  selector: 'mep-scales-settings',
  templateUrl: './scales-settings.component.html',
  styleUrls: ['./scales-settings.component.scss']
})
export class ScalesSettingsComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  alive = true;
  gridOptions: MEPGridOptions;
  isScalesLoaded$: Observable<boolean>;
  isScalesLoading$: Observable<boolean>;
  isScaleSaving$: Observable<boolean>;
  isPopupVisible$: Observable<boolean>;
  isCreateScalePopupVisible$: Observable<boolean>;

  disableDeleteScale$: Observable<boolean>;
  selectionChangedRaised = false;
  selectedRowsData;

  constructor(
    private scalesFacade: ScalesFacade,
    private scalesGridConfig: ScalesSettingsGridConfig,
    private translocoService: TranslocoService,
    private confirmationDialog: ConfirmationDialog
  ) {
    this.configureGridOptions();
    this.clearSelectedScale(true)
  }

  ngOnInit(): void {
    this.isScalesLoaded$ = this.scalesFacade.isScalesLoaded$;
    this.isScaleSaving$ = this.scalesFacade.isSavingScale$;
    this.isPopupVisible$ = this.scalesFacade.isPopupVisible$;
    this.disableDeleteScale$ = this.scalesFacade.disableDeleteScale$;

    this.scalesFacade.scales$.pipe(takeWhile(() => this.alive)).subscribe(scalesData => {
      this.gridOptions.dataSource = scalesData;
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.scalesGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.scrolling.rowRenderingMode = 'virtual',
    this.gridOptions.paging.enabled = true;
    this.gridOptions.paging.pageSize = 25;
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate('scalesFeature.scalesList.search'),
    };
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);

    this.gridOptions.onRowClick = this.onRowClick;

    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  onToolbarPreparing(e) {
    const items: [{ location: string; template: string; text?: string; onClick?: () => {}, disableItem$?: Observable<boolean>, tooltipText?: string, name?: string }] = e.toolbarOptions.items;
    const index = items.findIndex(item => item.name === 'searchPanel');
    items[index].location = 'before';

    items.unshift(
      {
        location: 'after',
        template: 'deleteAction',
        disableItem$: this.disableDeleteScale$,
        tooltipText: this.translocoService.translate('deleteButton'),
        onClick: this.deleteScale.bind(this)
      },
      {
        location: 'after',
        template: 'createAction',
        text: this.translocoService.translate('scalesFeature.newScales.createScale'),
        onClick: this.createScale.bind(this)
      });
  }

  onScaleCreated(scale) {
    const createdScale: Scale = {
      name: scale.name,
      screenLength: scale.screenLength,
      screenUnitType: scale.screenLengthUoM.name,
      drawingLength: scale.drawingLength,
      drawingUnitType: scale.drawingLengthUoM.name,
      scaleType: 'custom'
    };
    this.scalesFacade.createScale(createdScale);
  }

  onRowClick = (event) => {
    if (!this.selectionChangedRaised) {
      const dataGrid = event.component;
      const keys = dataGrid.getSelectedRowKeys();
      dataGrid.deselectRows(keys);
    }
    this.selectionChangedRaised = false;
  }

  onSelectionChanged(event) {
    this.selectionChangedRaised = true;
    if (event.selectedRowsData.length) {
      this.selectedRowsData = event.selectedRowsData[0];
      this.setSelectedScale(this.selectedRowsData.id);
    } else {
      this.clearSelectedScale(true);
    }
  }

  onCreateScaleCanceled() {
    this.scalesFacade.cancelScaleDialog();
  }

  createScale() {
    this.scalesFacade.openCreateScaleDialog();
  }

  setSelectedScale(scaleId) {
    this.scalesFacade.setSelectedScale(scaleId);
  }

  deleteScale() {
    if (this.selectedRowsData?.id) {
      const deleteDialog = this.confirmationDialog.deleteConfirmation();
      deleteDialog.afterClosed$.subscribe(dialogResult => {
        if (dialogResult) {
          this.scalesFacade.deleteScale(this.selectedRowsData.id);
          this.mepGrid.dxGrid?.instance?.deselectAll();
          this.selectedRowsData = null;
        }
      });
    }
  }

  clearSelectedScale(internalCall): void {
    if (internalCall) {
      this.setSelectedScale(null);
    }
  }

}
