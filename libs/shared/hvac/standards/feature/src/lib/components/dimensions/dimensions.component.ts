import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { takeUntil } from 'rxjs/operators';
import { DimensionsGridConfig } from './configuration/dimensions-grid-config';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Dimension, UpdateDimensionRequest } from '@hcworkspace/shared/hvac/standards/model';
import { DimensionsGridColumnDefinition } from './configuration/dimensions-grid-column-definition';
import { MEPToolbarItem, defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { DimensionPanelComponent } from './dimension-panel/dimension-panel.component';
import { MeasurementType, UnitConversionService } from '../../services/unit-conversion.service';
import { SharedUserInterfaceMepGridModule } from '../../../../../../../user-interface/mep-grid/src/lib/shared-user-interface-mep-grid.module';
import { NgClass, NgIf, AsyncPipe } from '@angular/common';
import { SharedUserInterfaceMepSpinnerModule } from '../../../../../../../user-interface/mep-spinner/src/lib/shared-user-interface-mep-spinner.module';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
    selector: 'mep-hvac-standards-dimensions',
    templateUrl: './dimensions.component.html',
    styleUrls: ['./dimensions.component.scss'],
    providers: [DimensionsGridConfig, DimensionsGridColumnDefinition],
    standalone: true,
    imports: [
        TranslocoModule,
        SharedUserInterfaceMepSpinnerModule,
        NgClass,
        SharedUserInterfaceMepGridModule,
        NgIf,
        DimensionPanelComponent,
        AsyncPipe,
    ],
})
export class DimensionsComponent implements OnInit, OnDestroy {
  @ViewChild('mepGrid') dimensionsGrid: MEPGridComponent;
  @ViewChild('dimensionPanel') dimensionPanel: DimensionPanelComponent;

  @Input() shape: string;

  @Output() openPanelEvent = new EventEmitter();
  @Output() closePanelEvent = new EventEmitter();

  private readonly unsubscribe$ = new Subject();
  toolbarItemDisabled$ = new BehaviorSubject(true);
  gridOptions: MEPGridOptions;
  selectedPressureClassId: string;
  selectedDimensionId: string;
  dimensions: Dimension[];
  focusedCell: { row: number, column: number };
  gauges = [...Array(50).keys()].map((num) => num + 1); // used to get gauges for 1..50

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly gridConfig: DimensionsGridConfig,
    private readonly dialogService: MepDialogService,
    private readonly unitConversionService: UnitConversionService
  ) {}

  ngOnInit(): void {
    this.selectedPressureClassId = null;
    this.selectedDimensionId = null;
    this.setupGridOptions();

    this.hvacStandardsFacade.selectedPressureClassId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedPressureClassId) => {
        if (selectedPressureClassId) {
          this.selectedPressureClassId = selectedPressureClassId;
          this.hvacStandardsFacade.loadDimensions(selectedPressureClassId);
          if (this.dimensionPanel) {
            this.dimensionPanel.closePanel();
          }
          setTimeout(() => {
            this.dimensionsGrid?.dxGrid.instance.deselectAll();
            this.toolbarItemDisabled$.next(true);
            this.focusedCell = null;
          });
        }
      });

    this.hvacStandardsFacade.dimensions$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((dimensions) => {
        if (dimensions) {
          let displayDimensions: Dimension[] = [];
          dimensions.forEach(dimension => {
            let displayDimension: Dimension = {
              id: dimension.id,
              gaugeLabel: dimension.gaugeLabel,
              shape: dimension.shape,
              longSideDimension: this.unitConversionService.convertToDisplay(dimension.longSideDimension, MeasurementType.Length),
            };
            displayDimensions.push(displayDimension);
          });

          this.gridOptions.columns.find(column => column.name === 'gauge').lookup.dataSource = this.gauges;

          this.dimensions = displayDimensions.filter(dimension => {
            return dimension.shape === this.shape;
          }).sort((a, b) => a.longSideDimension - b.longSideDimension);

          // if this.gridOptions.dataSource is set with empty array([]), gridOptions will crash and subsequent options cannot be set
          this.gridOptions.dataSource = this.dimensions && this.dimensions.length > 0 ? this.dimensions : null;
        }

        if (this.dimensionsGrid && this.dimensionsGrid.dxGrid) {
          this.dimensionsGrid.dxGrid.showColumnHeaders = this.dimensions && this.dimensions.length > 0;
        }
      });
  }

  private setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions(this.shape, this.onDimensionColumnDuplicateValidation.bind(this));
    this.gridOptions['editing'].mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions['scrolling'].showScrollbar = 'onHover';
    this.gridOptions.dataSource = null;
    this.gridOptions.showBorders = false;
    this.gridOptions.hoverStateEnabled = false;
    this.gridOptions.showColumnLines = true;
    this.gridOptions.showRowLines = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.onSaved = (event) => this.onSaved(event);
    this.gridOptions.onContentReady = (event) => this.onContentReady(event);
    this.gridOptions.onFocusedCellChanged = (event) => this.onFocusedCellChanged(event);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.toolbarItemDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteDimension();
        },
      },
      {
        location: 'after',
        ...defaultAddToolbarItem,
        itemClicked: (action: MEPToolbarItem) => {
          this.dimensionPanel.openPanel();
        },
      }
    ];
  }

  deleteDimension() {
    const deleteDialog = this.dialogService.deleteConfirmation();

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
         this.gridOptions.dataSource = this.dimensions.filter(dimension => dimension.id !== this.selectedDimensionId);
         this.hvacStandardsFacade.deleteDimension(this.selectedDimensionId);
        this.setSelectedDimensionId(null);
      }
    });
  }

  setSelectedDimensionId(id) {
    if (!id) {
      this.selectedDimensionId = null;
      this.toolbarItemDisabled$.next(true);
    }
    else {
      this.selectedDimensionId = id;
      this.toolbarItemDisabled$.next(false);
    }
  }

  onSelectionChanged(event): void {
    if (event.selectedRowsData.length > 0) {
      this.setSelectedDimensionId(event.selectedRowsData[0].id);
    }
    else {
      this.setSelectedDimensionId(null);
    }
  }

  onFocusedCellChanged(event): void {
    this.focusedCell = { row: event.rowIndex, column: event.columnIndex };
  }

  onSaved(event): void {
    const data = event?.changes?.[0]?.data;
    if (data) {
      const dimension = this.dimensions.find(dimension => dimension.id === data.id);

      if (data.gauges) {
        // This is required since this.dimensions[n].gaugeLabel is a bit different than the data in the grid
        dimension.gaugeLabel = data.gauges;
      }

      const updateDimensionRequest: UpdateDimensionRequest = {
        longSideDimension: this.unitConversionService.convertToSave(dimension.longSideDimension, MeasurementType.Length),
        gaugeLabel: dimension.gaugeLabel,
        shape: dimension.shape,
      };

      this.hvacStandardsFacade.editDimension(dimension.id, updateDimensionRequest);
    }
  }

  setFocusedCell(): void {
    // this is used to re-select the focused cell after dropdown edit
    if (this.focusedCell?.row !== undefined) {
      this.dimensionsGrid?.dxGrid.instance.getCellElement(this.focusedCell.row, this.focusedCell.column).focus();
    }
  }

  onContentReady(event): void {
    if (this.gridOptions.dataSource?.[0]?.pressureClassId === this.selectedPressureClassId) {
      this.setFocusedCell();
    }
  }

  onPanelOpened(): void {
    this.openPanelEvent.emit();
  }

  onPanelClosed(): void {
    this.closePanelEvent.emit();
  }

  onDimensionColumnDuplicateValidation(event: any): boolean {
    // Compare with the displayed values
    if (this.dimensions.find(dimension => event.data.id != dimension.id && event.data.shape === dimension.shape && dimension.longSideDimension === event.value)) {
      return false;
    }
    
    return true;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
