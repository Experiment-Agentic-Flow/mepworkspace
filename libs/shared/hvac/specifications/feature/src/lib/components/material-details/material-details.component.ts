import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { GaugesGridColumnDefinition } from './configuration/gauges-grid-column-definition';
import { GaugesGridConfig } from './configuration/gauges-grid-config';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { takeUntil, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'hvac-specifications-material-details',
  templateUrl: './material-details.component.html',
  styleUrls: ['./material-details.component.scss'],
  providers: [GaugesGridConfig, GaugesGridColumnDefinition]
})
export class MaterialDetailsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  gridOptions: MEPGridOptions;
  isGaugesGridVisible$ = new BehaviorSubject(false);
  isSpinnerVisible = false;

  constructor(
    private readonly hvacSpecificationsFacade: HvacSpecificationsFacade,
    private readonly gridConfig: GaugesGridConfig
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();

    this.hvacSpecificationsFacade.selectedMaterialId$
      .pipe(
       takeUntil(this.unsubscribe$))
      .subscribe((selectedMaterialId) => {
        console.log('MaterialDetailsComponent', 'selectedMaterialId$');
        if (selectedMaterialId) {
          // Show the spinner only if a material is selected and the gauges have to be loaded up
          this.isSpinnerVisible = true;
        }
        this.clearGaugesDataSource();
        this.hvacSpecificationsFacade.setGauges(undefined);
    });

    this.hvacSpecificationsFacade.gauges$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacSpecificationsFacade.selectedMaterialId$))
      .subscribe(([gauges, selectedMaterialId]) => {
        console.log('MaterialDetailsComponent', 'gauges$');

        if (selectedMaterialId && gauges) {
          this.isSpinnerVisible = false;
          
          if (gauges?.length > 0) {
            this.gridOptions.dataSource = gauges;
            this.isGaugesGridVisible$.next(true);
          }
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

  private clearGaugesDataSource() {
    this.isGaugesGridVisible$.next(false);
    if (this.gridOptions) {
      this.gridOptions.dataSource = null;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
