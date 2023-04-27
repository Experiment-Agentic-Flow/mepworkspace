import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StateService } from '../../application-services/state.service';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { PressureClassesGridConfig } from './configuration/pressure-classes-grid-config';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PressureClass } from '@hcworkspace/shared/hvac/standards/model';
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
          console.log('a', selectedPressureClassId, dimensions, allGauges, standards);
          const metalId = standards.find(s => s.pressureClasses.find(p => p.pressureClassId == selectedPressureClassId)).metalId;
          const gauges = allGauges.filter(g => g.metalId == metalId);//.map(g => g.gaugeNumber);

          const dataSource = dimensions.map(x => {
            x.gauge = gauges[0]?.gaugeNumber;
            x['gauges'] = gauges;
            return x;
          });//{...pressureClasses, gauges};

          console.log('dataSource', dataSource);

          this.gridOptions.dataSource = dataSource;
          // this.gridOptions.dataSource = gauges;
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
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
