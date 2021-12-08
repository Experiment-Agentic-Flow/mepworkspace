import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { TakeoffSelectedReplacementItemGridConfig } from './configuration/takeoff-selected-replacement-item-grid.config';
import { TakeoffSelectedReplacementItemGridColumnDefinition } from './configuration/takeoff-selected-replacement-item-grid-column-definition';
import { takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'mep-takeoff-selected-replacement-item-grid',
  templateUrl: './takeoff-selected-replacement-item-grid.component.html',
  styleUrls: ['./takeoff-selected-replacement-item-grid.component.scss'],
  providers: [TakeoffSelectedReplacementItemGridConfig, TakeoffSelectedReplacementItemGridColumnDefinition],
})
export class TakeoffSelectedReplacementItemGridComponent implements OnInit, OnDestroy {
  @Input() selectedReplacementItem$: Observable<EstimateLineItem>;

  selectedReplacementItem: EstimateLineItem;
  gridOptions: MEPGridOptions;
  dataSource: DataSource;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private gridConfig: TakeoffSelectedReplacementItemGridConfig) {
    this.gridOptions = this.gridConfig.options;
  }

  ngOnInit(): void {
    this.selectedReplacementItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedLineItem) => {
      this.selectedReplacementItem = selectedLineItem;
      this.updateDataSource();
    });
  }

  updateDataSource() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [this.selectedReplacementItem ? this.selectedReplacementItem : <EstimateLineItem>{ id: null }],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
