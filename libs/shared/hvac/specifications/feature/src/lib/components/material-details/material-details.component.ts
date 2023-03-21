import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { GaugesGridColumnDefinition } from './configuration/gauges-grid-column-definition';
import { GaugesGridConfig } from './configuration/gauges-grid-config';
import { Gauge } from '@hcworkspace/shared/hvac/specifications/model';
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
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  isGaugesGridVisible$ = new BehaviorSubject(false);
  isSpinnerVisible = false;

  constructor(
    private readonly hvacSpecificationsFacade: HvacSpecificationsFacade,
    private readonly translocoService: TranslocoService, //TODO - needed?
    private gridConfig: GaugesGridConfig
  ) {
    console.log(new Date().toLocaleTimeString(), 'MaterialDetailsComponent', 'constructor'); // TODO remove logging
  }

  ngOnInit(): void {
    console.log(new Date().toLocaleTimeString(), 'MaterialDetailsComponent', 'ngOnInit'); // TODO remove logging

    this.hvacSpecificationsFacade.selectedMaterialId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedMaterialId) => {
        console.log(new Date().toLocaleTimeString(), 'MaterialsComponent:', 'ngOnInit', 'hvacSpecificationsFacade.selectedMaterialId$', 'selectedMaterialId:', 
          selectedMaterialId); // TODO remove logging

        this.isSpinnerVisible = true;
        this.clearGaugesDataSource();
    });

    this.hvacSpecificationsFacade.gauges$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacSpecificationsFacade.selectedMaterialId$))
      .subscribe(([gauges, selectedMaterialId]) => {
        console.log(new Date().toLocaleTimeString(), 'MaterialsComponent:', 'ngOnInit', 'hvacSpecificationsFacade.gauges$', 'selectedMaterialId:', 
          selectedMaterialId, 'gauges:', gauges); // TODO remove logging

        if (selectedMaterialId && gauges?.length > 0) {
          this.isSpinnerVisible = false;

          this.gridOptions.dataSource = gauges.sort((a, b) => a.gaugeNumber.localeCompare(b.gaugeNumber)); //TODO sort
          this.isGaugesGridVisible$.next(true);
        }
      });

    this.setupGridOptions();
  }

  private setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();

    //console.log(new Date().toLocaleTimeString(), 'MaterialDetailsComponent:', 'setupGridOptions', this.gridOptions); // TODO remove logging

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
    this.gridOptions.height = '100%';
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
