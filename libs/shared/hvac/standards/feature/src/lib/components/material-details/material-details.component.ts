import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { GaugesGridColumnDefinition } from './configuration/gauges-grid-column-definition';
import { GaugesGridConfig } from './configuration/gauges-grid-config';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { takeUntil, withLatestFrom } from 'rxjs/operators';
import { Gauge, UpdateGaugeRequest } from '@hcworkspace/shared/hvac/standards/model';

@Component({
  selector: 'hvac-standards-material-details',
  templateUrl: './material-details.component.html',
  styleUrls: ['./material-details.component.scss'],
  providers: [GaugesGridConfig, GaugesGridColumnDefinition],
})
export class MaterialDetailsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  gridOptions: MEPGridOptions;
  isGaugesGridVisible$ = new BehaviorSubject(false);
  gauges: Gauge[];

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly gridConfig: GaugesGridConfig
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


            this.gridOptions.dataSource = gauges.sort((a, b) =>
              a.label > b.label ? -1 : 1
            );
            this.gauges = gauges.sort((a, b) =>
              a.label > b.label ? -1 : 1
            );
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
        cost: data.cost,
        label: data.label,
        weight: data.weight
      };

      this.hvacStandardsFacade.editGauge(gauge.id, updateGaugeRequest);
    }
  }

  private setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions['editing'].mode = 'cell';
    this.gridOptions['editing'].allowUpdating = true;
    this.gridOptions['editing'].allowAdding = true;
    this.gridOptions.onFocusedCellChanging = event => this.updateValueToSave(event)
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions['scrolling'].showScrollbar = 'onHover';
    this.gridOptions.dataSource = null;
    this.gridOptions.showBorders = false;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.hoverStateEnabled = false;
    this.gridOptions.showColumnLines = true;
    this.gridOptions.showRowLines = true;
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.onSaved = (event) => this.onSaved(event);
  }


  public updateValueToSave(event,) {
    //  alert('Please');
    const stringParts = String(event.event.target.value).split('.');
    stringParts[0] = stringParts[0].replace(/\,+/g, '').slice(0, 6);
    event.event.target.value = stringParts.join('.');
    // event.event.target.value = this.unitConversionService.convertToSave(event.event.target.value, measurementType);
  };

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
