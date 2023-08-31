import { Component, OnDestroy, OnInit } from '@angular/core';
import { MEPGridOptions, createEditingOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAutoFittingsGridColumnDefinition } from './configuration/takeoff-auto-fittings-preview-grid-column-definition';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'mep-takeoff-auto-fittings-preview',
  templateUrl: './takeoff-auto-fittings-preview.component.html',
  styleUrls: ['./takeoff-auto-fittings-preview.component.scss'],
  providers: [TakeoffAutoFittingsGridColumnDefinition],
})
export class TakeoffAutoFittingsPreviewComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  unsubscribe$ = new Subject();
  
  constructor(
    private columnDefinitions: TakeoffAutoFittingsGridColumnDefinition,
    private autoFittingsFacade: AutomaticFittingsFacade
  ) {}
  ngOnInit(): void {
    this.gridOptions = createGridOptions({
      columns: [this.columnDefinitions.description, this.columnDefinitions.size, this.columnDefinitions.quantity],
      allowColumnResizing: true,
      allowColumnReordering: false,
      dataSource: new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [],
        }),
      }),
      editing: createEditingOptions({
        mode: 'cell',
      }),
    });
    this.autoFittingsFacade.fittingsSolutions$
      .pipe(
        filter((solutions) => solutions !== null && solutions.length > 0),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((solutions) => {
        this.gridOptions.dataSource = solutions;
      });
  }
  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
