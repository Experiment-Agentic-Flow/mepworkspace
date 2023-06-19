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

@Component({
  selector: 'mep-hvac-standards-dimensions',
  templateUrl: './dimensions.component.html',
  styleUrls: ['./dimensions.component.scss'],
  providers: [DimensionsGridConfig, DimensionsGridColumnDefinition]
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
  isSpinnerVisible$ = new BehaviorSubject(false);
  selectedPressureClassId: string;
  selectedDimensionId: string;
  dimensions: Dimension[];
  focusedCell: { row: number, column: number };
  gauges = [...Array(40).keys()].map((num) => num + 1); // used to get gauges for 1..40

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly gridConfig: DimensionsGridConfig,
    private readonly dialogService: MepDialogService
  ) {
  }

  ngOnInit(): void {
    this.selectedPressureClassId = null;
    this.selectedDimensionId = null;
    this.setupGridOptions();

    this.hvacStandardsFacade.selectedPressureClassId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedPressureClassId) => {
        if (selectedPressureClassId) {
          // Show the spinner only if a pressureClass is selected
          this.isSpinnerVisible$.next(true);
          this.selectedPressureClassId = selectedPressureClassId;
          this.hvacStandardsFacade.loadDimensions(selectedPressureClassId);
          if(this.dimensionPanel) {
            this.dimensionPanel.closePanel();
          }
          setTimeout(() => {
            this.dimensionsGrid.dxGrid.instance.deselectAll();
            this.toolbarItemDisabled$.next(true);
            this.focusedCell = null;
          });
        }
      });

    this.hvacStandardsFacade.dimensions$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((dimensions) => {
        if (dimensions) {
          this.gridOptions.columns.find(column => column.name === 'gauge').lookup.dataSource = this.gauges;

          // TODO - add validation so there cannot be duplicate dimensions
          this.dimensions = dimensions.filter(dimension => {
            return dimension.shape === this.shape;
          }).map(dimension => {
            // set the dimension's gauge to the 0th in the list if a valid one isn't already selected
            dimension.gauge = this.gauges.find(gauge => gauge === dimension.gauge) ?? this.gauges[0];
            return dimension;
          }).sort((a, b) => a.dimension - b.dimension);

          this.gridOptions.dataSource = this.dimensions;
        }
      });
  }

  private setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions(this.shape);
    this.gridOptions['editing'].mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions['scrolling'].showScrollbar = 'onHover';
    this.gridOptions.dataSource = null;
    this.gridOptions.showBorders = false;
    this.gridOptions.hoverStateEnabled = false;
    this.gridOptions.showColumnLines = true;
    this.gridOptions.showRowLines = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.keyExpr = 'dimensionId';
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
        this.gridOptions.dataSource = this.dimensions.filter(dimension => dimension.dimensionId !== this.selectedDimensionId);
        this.hvacStandardsFacade.deleteDimension(this.selectedDimensionId);
        this.setSelectedDimensionId(null);
      }
    });
  }

  setSelectedDimensionId(dimensionId) {
    if(!dimensionId) {
      this.selectedDimensionId = null;
      this.toolbarItemDisabled$.next(true);
    }
    else {
      this.selectedDimensionId = dimensionId;
      this.toolbarItemDisabled$.next(false);
    }
  }

  onSelectionChanged(event): void {
    if (event.selectedRowsData.length > 0) {
      this.setSelectedDimensionId(event.selectedRowsData[0].dimensionId);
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
      const dimension = this.dimensions.find(dimension => dimension.dimensionId === data.dimensionId);

      if (data.gauges) {
        dimension.gauge = event.changes[0].data.gauges;
      }

      const updateDimensionRequest: UpdateDimensionRequest = {
        dimension: dimension.dimension,
        gauge: dimension.gauge
      };

      this.hvacStandardsFacade.editDimension(dimension.dimensionId, updateDimensionRequest);
    }
  }

  setFocusedCell(): void {
    // this is used to re-select the focused cell after dropdown edit
    if (this.focusedCell?.row !== undefined) {
      this.dimensionsGrid.dxGrid.instance.getCellElement(this.focusedCell.row, this.focusedCell.column).focus();
    }
  }

  onContentReady(event): void {
    if(!this.gridOptions.dataSource?.[0]) {
      this.isSpinnerVisible$.next(false);
      return;
    }
    if (this.gridOptions.dataSource?.[0].pressureClassId === this.selectedPressureClassId) {
      this.setFocusedCell();
      this.isSpinnerVisible$.next(false);
    }
  }

  onPanelOpened(): void {
    this.openPanelEvent.emit();
  }

  onPanelClosed(): void {
    this.closePanelEvent.emit();
  }

  onDimensionCreated(): void {
    this.isSpinnerVisible$.next(true);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
