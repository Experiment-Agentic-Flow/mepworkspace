import { Component, OnDestroy, OnInit } from '@angular/core';
import { TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { createEditingOptions } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/options/editing-options';
import { Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { TakeoffLaborGridColumnDefinition } from './configuration/takeoff-labor-grid-column-definition';

@Component({
  selector: 'mep-takeoff-labor',
  templateUrl: './takeoff-labor.component.html',
  styleUrls: ['./takeoff-labor.component.scss'],
  providers: [
    TakeoffLaborGridColumnDefinition,
  ],
})
export class TakeoffLaborComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  unsubscribe$ = new Subject();
  
  constructor(
    private takeoffPricingFacade: TakeoffPricingFacade,
    private columnDefinitions: TakeoffLaborGridColumnDefinition,
  ) {}

  ngOnInit(): void {
    this.gridOptions = createGridOptions({
      columns: [this.columnDefinitions.labor, this.columnDefinitions.laborUnit, this.columnDefinitions.totalLabor],
      dataSource: new DataSource({
        load: (options) => {
          return this.takeoffPricingFacade.takeoffPricing$.pipe(
            map((pricing) => {
              return { data: pricing, totalCount: 1 }
            }),
            take(1)).toPromise();           
        }
      }),
      keyExpr: 'id',
      allowColumnReordering: false,
      allowColumnResizing: false,
      editing: createEditingOptions({
        mode: 'cell',
      }),
    });

    this.takeoffPricingFacade.takeoffPricing$.pipe(
      takeUntil(this.unsubscribe$)).subscribe(() => {
      (this.gridOptions.dataSource as DataSource).reload();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

}
