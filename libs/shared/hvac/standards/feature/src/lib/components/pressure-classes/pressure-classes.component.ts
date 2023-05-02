import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StateService } from '../../application-services/state.service';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { PressureClassesGridConfig } from './configuration/pressure-classes-grid-config';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Dimension } from '@hcworkspace/shared/hvac/standards/model';
import { PressureClassesGridColumnDefinition } from './configuration/pressure-classes-grid-column-definition';

@Component({
  selector: 'mep-hvac-standards-pressure-classes',
  templateUrl: './pressure-classes.component.html',
  styleUrls: ['./pressure-classes.component.scss'],
  providers: [PressureClassesGridConfig, PressureClassesGridColumnDefinition]
})
export class PressureClassesComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  gridOptions: MEPGridOptions;
  isSpinnerVisible = false;
  dimensions: Dimension[];
  focusedCell: {row: 0, column: 0};
  @ViewChild('mepGrid') dimensionsGrid: MEPGridComponent;


  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly stateService: StateService,
    private readonly gridConfig: PressureClassesGridConfig
    ) {
  }

  ngOnInit(): void {
    this.setupGridOptions();

    this.hvacStandardsFacade.selectedPressureClassId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([selectedPressureClassId]) => {
        if (selectedPressureClassId) {
          // Show the spinner only if a pressureClass is selected
          this.isSpinnerVisible = true;
          this.hvacStandardsFacade.loadDimensions(selectedPressureClassId);
        }
    });

    this.hvacStandardsFacade.dimensions$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(
        this.hvacStandardsFacade.selectedPressureClassId$,
        this.hvacStandardsFacade.gauges$,
        this.hvacStandardsFacade.standards$
      ))
      .subscribe(([dimensions, selectedPressureClassId, allGauges, standards]) => {
        if (selectedPressureClassId && dimensions && allGauges && standards) {
          this.isSpinnerVisible = false;
          const metalId = standards.find(s => s.pressureClasses.find(p => p.pressureClassId == selectedPressureClassId)).metalId;
          const gauges = allGauges.filter(g => g.metalId == metalId);

          if(!this.gridOptions.columns.find(c => c.name == 'gauge').lookup.dataSource) {
            this.gridOptions.columns.find(c => c.name == 'gauge').lookup.dataSource = gauges;
          }

          this.dimensions = dimensions.map(d => {
            d.gauge = gauges.find(g => g.gaugeNumber == d.gauge)?.gaugeNumber ?? gauges[0]?.gaugeNumber;
            return d;
          });
          this.gridOptions.dataSource = this.dimensions;
        }
    });
  }

  private setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();

    this.gridOptions['editing'].mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions['scrolling'].showScrollbar = 'onHover';
    this.gridOptions.dataSource = null;
    this.gridOptions.showBorders = false;
    this.gridOptions.hoverStateEnabled = false;
    this.gridOptions.showColumnLines = true;
    this.gridOptions.showRowLines = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.onSaved = (event) => this.onSaved(event);
    this.gridOptions.onFocusedCellChanged = (event) => this.onFocusedCellChanged(event);
  }

  onFocusedCellChanged(event) {
    this.focusedCell = {row: event.rowIndex, column: event.columnIndex};
    console.log('dataGrid', this.dimensionsGrid.dxGrid);
  }

  onSaved(event) {
    if(!event.changes[0].key.gauges) {
      return;
    }
    const dimension = this.dimensions.find(d => d.dimensionId == event.changes[0].data.dimensionId);
    dimension.gauge = event.changes[0].key.gauges.gaugeNumber;

    // this is used to re-select the focused cell after dropdown edit
    setTimeout(() => {
      this.dimensionsGrid.dxGrid.instance.getCellElement(this.focusedCell.row, this.focusedCell.column).focus();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
