import { Component, OnInit, ViewChild } from '@angular/core';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { combineLatest, Observable } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ScalesSettingsGridConfig } from './configuration/scales-settings-grid.config';

@Component({
  selector: 'mep-scales-settings',
  templateUrl: './scales-settings.component.html',
  styleUrls: ['./scales-settings.component.scss'],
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

  constructor(
    private scalesFacade: ScalesFacade,
    private scalesGridConfig: ScalesSettingsGridConfig,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService,
    private stateService: StateService
  ) {
    this.configureGridOptions();
    this.scalesFacade.clearSelectedScale();
  }

  ngOnInit(): void {
    this.isScalesLoaded$ = this.scalesFacade.isScalesLoaded$;
    this.isScaleSaving$ = this.scalesFacade.isSavingScale$;
    this.isPopupVisible$ = this.scalesFacade.isPopupVisible$;
    this.disableDeleteScale$ = this.scalesFacade.disableDeleteScale$;

    combineLatest([this.stateService.region$, this.scalesFacade.scales$])
      .pipe(
        takeWhile(() => this.alive),
        map(([region, scalesData]) =>
          region && region !== 'US' && region !== 'CA'
            ? scalesData.filter((d) => d.scaleType !== ScaleType.Imperial)
            : scalesData
        )
      )
      .subscribe((scales) => (this.gridOptions.dataSource = scales));
  }

  private configureGridOptions() {
    this.gridOptions = this.scalesGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.paging.enabled = true;
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.sorting.mode = 'single';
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
    const { items } = e.toolbarOptions;
    const index = items.findIndex((item) => item.name === 'searchPanel');
    items[index].location = 'before';

    items.unshift(
      {
        location: 'after',
        template: 'deleteAction',
        disableItem$: this.disableDeleteScale$,
        tooltipText: this.translocoService.translate('deleteButton'),
        itemClicked: (_) => this.deleteScale(),
      },
      {
        location: 'after',
        template: 'createAction',
        text: this.translocoService.translate('scalesFeature.newScales.createScale'),
        itemClicked: (_) => this.createScale(),
      }
    );
  }

  onScaleCreated(scale) {
    const abbrLookUp = { Feet: 'Ft', Inches: 'In', Meters: 'm', Centimeters: 'cm' };
    const createdScale: Scale = {
      id: null,
      name: scale.name,
      screenLength: scale.screenLength,
      screenUnitType: scale.screenLengthUoM.name,
      screenUoM: {
        id: Guid.create().toString(),
        name: scale.screenLengthUoM.label,
        abbreviation: abbrLookUp[scale.screenLengthUoM.label],
        isMetric: this.isMetric(scale.screenLengthUoM.label),
      },
      drawingLength: scale.drawingLength,
      drawingUnitType: scale.drawingLengthUoM.name,
      drawingUoM: {
        id: Guid.create().toString(),
        name: scale.drawingLengthUoM.label,
        abbreviation: abbrLookUp[scale.drawingLengthUoM.label],
        isMetric: this.isMetric(scale.drawingLengthUoM.label),
      },
      scaleType: ScaleType.Custom,
    };
    this.scalesFacade.createScale(createdScale);
  }

  isMetric = (lengthType: string) => !['Feet', 'Inches'].includes(lengthType);

  onRowClick = (event) => {
    if (!this.selectionChangedRaised) {
      const dataGrid = event.component;
      const keys = dataGrid.getSelectedRowKeys();
      dataGrid.deselectRows(keys);
    }
    this.selectionChangedRaised = false;
  };

  onSelectionChanged(event) {
    this.selectionChangedRaised = true;
    if (event.selectedRowsData.length) {
      this.setSelectedScale(event.selectedRowsData[0].id);
    } else {
      this.scalesFacade.clearSelectedScale();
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
    const deleteDialog = this.dialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.scalesFacade.deleteScale();
        this.mepGrid.dxGrid?.instance?.deselectAll();
      }
    });
  }
}
