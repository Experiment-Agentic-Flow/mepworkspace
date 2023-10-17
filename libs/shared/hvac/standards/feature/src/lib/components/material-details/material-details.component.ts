import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { GaugesGridColumnDefinition } from './configuration/gauges-grid-column-definition';
import { GaugesGridConfig } from './configuration/gauges-grid-config';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { takeUntil, withLatestFrom } from 'rxjs/operators';
import { Gauge, UpdateGaugeRequest } from '@hcworkspace/shared/hvac/standards/model';
import { MeasurementType, UnitConversionService } from '../../services/unit-conversion.service';
import { SharedUserInterfaceMepGridModule } from '../../../../../../../user-interface/mep-grid/src/lib/shared-user-interface-mep-grid.module';
import { NgIf, AsyncPipe } from '@angular/common';
import { SharedUserInterfaceMepSpinnerModule } from '../../../../../../../user-interface/mep-spinner/src/lib/shared-user-interface-mep-spinner.module';

@Component({
    selector: 'hvac-standards-material-details',
    templateUrl: './material-details.component.html',
    styleUrls: ['./material-details.component.scss'],
    providers: [GaugesGridConfig, GaugesGridColumnDefinition],
    standalone: true,
    imports: [
        SharedUserInterfaceMepSpinnerModule,
        NgIf,
        SharedUserInterfaceMepGridModule,
        AsyncPipe,
    ],
})
export class MaterialDetailsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  gridOptions: MEPGridOptions;
  isGaugesGridVisible$ = new BehaviorSubject(false);
  gauges: Gauge[];

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly gridConfig: GaugesGridConfig,
    private readonly unitConversionService: UnitConversionService
  ) { }

  ngOnInit(): void {
    this.setupGridOptions();

    this.hvacStandardsFacade.selectedMaterialId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedMaterialId) => {
        this.clearGaugesDataSource();
        this.hvacStandardsFacade.setGauges(undefined);
      });

    this.hvacStandardsFacade.gauges$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedMaterialId$))
      .subscribe(([gauges, selectedMaterialId]) => {
        if (selectedMaterialId && gauges) {
          if (gauges?.length > 0) {
            let displayGauges: Gauge[] = [];

            gauges.forEach(gauge => {
              let displayGauge: Gauge = {
                id: gauge.id,
                label: gauge.label,
                cost: this.unitConversionService.convertToDisplay(gauge.cost, MeasurementType.UnitlessPerMass),
                weight: this.unitConversionService.convertToDisplay(gauge.weight, MeasurementType.MassPerArea),
              };
              displayGauges.push(displayGauge);
            });
            displayGauges.sort((a, b) =>
              a.label > b.label ? -1 : 1
            );
            this.gridOptions.dataSource = displayGauges;
            this.gauges = displayGauges;
            this.isGaugesGridVisible$.next(true);
          }
        }
      });
  }

  onSaved(event): void {
    const data = event?.changes?.[0]?.data;
    if (data) {
      const gauge = this.gauges.find(gauge => gauge.id === data.id);

      const updateGaugeRequest: UpdateGaugeRequest = {
        label: gauge.label,
        cost: this.unitConversionService.convertToSave(gauge.cost, MeasurementType.UnitlessPerMass),
        weight: this.unitConversionService.convertToSave(gauge.weight, MeasurementType.MassPerArea),
      };

      this.hvacStandardsFacade.editGauge(gauge.id, updateGaugeRequest);
    }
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
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.onSaved = (event) => this.onSaved(event);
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
