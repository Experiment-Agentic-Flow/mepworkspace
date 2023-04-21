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
  pressureClass: PressureClass;
    
  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly stateService: StateService,
    private readonly gridConfig: PressureClassesGridConfig
    ) {
  }

  ngOnInit(): void {
    this.setupGridOptions();

    this.hvacStandardsFacade.selectedPressureClassId$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedStandardId$))
      .subscribe(([selectedPressureClassId, selectedStandardId]) => {
        if (selectedPressureClassId) {
          // Show the spinner only if a pressureClass is selected
          this.isSpinnerVisible = true;
        }
        this.hvacStandardsFacade.loadPressureClasses(selectedStandardId);
    });

    this.hvacStandardsFacade.pressureClasses$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedPressureClassId$))
      .subscribe(([pressureClasses, selectedPressureClassId]) => {
        if (selectedPressureClassId && pressureClasses) {
          this.isSpinnerVisible = false;
          this.pressureClass = pressureClasses.find(x => x.pressureClassId === selectedPressureClassId);
          
          this.gridOptions.dataSource = pressureClasses;//this.pressureClass;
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
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
