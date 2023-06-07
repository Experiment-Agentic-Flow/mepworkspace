import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TakeoffLaborFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { createEditingOptions } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/options/editing-options';
import { Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { TakeoffLaborGridColumnDefinition } from './configuration/takeoff-labor-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';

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
  @Input() laborColumnCaption: string = null;
  @Input() showLaborQuantity: boolean = true;
  unsubscribe$ = new Subject();
  
  constructor(
    private takeoffLaborFacade: TakeoffLaborFacade,
    private columnDefinitions: TakeoffLaborGridColumnDefinition,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    if(this.laborColumnCaption) {
      this.columnDefinitions.labor.caption = `${this.laborColumnCaption} (${this.translocoService.translate('sharedTakeoffFeature.takeoffLabor.hrs')})`
    }

    const columnsList = this.showLaborQuantity ?
      [this.columnDefinitions.labor, this.columnDefinitions.laborQuantity, this.columnDefinitions.laborTotal] :
      [this.columnDefinitions.labor, this.columnDefinitions.laborTotal];

    if(!this.showLaborQuantity) {
      this.columnDefinitions.labor.width = "50%";
      this.columnDefinitions.laborTotal.width = "50%";
    }

    this.gridOptions = createGridOptions({
      columns: columnsList,
      dataSource: new DataSource({
        load: (options) => {
          return this.takeoffLaborFacade.takeoffLabor$.pipe(
            map((labor) => {
              return { data: labor, totalCount: 1 }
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

    this.takeoffLaborFacade.takeoffLabor$.pipe(
      takeUntil(this.unsubscribe$)).subscribe(() => {
      (this.gridOptions.dataSource as DataSource).reload();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

}
