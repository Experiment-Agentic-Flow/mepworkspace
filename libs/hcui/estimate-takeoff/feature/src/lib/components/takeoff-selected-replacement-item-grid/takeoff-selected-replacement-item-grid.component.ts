import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Component, Input, OnDestroy, OnInit, OnChanges } from '@angular/core';
import { addOrRemoveReadOnlyCSS, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { TakeoffSelectedReplacementItemGridConfig } from './configuration/takeoff-selected-replacement-item-grid.config';
import { TakeoffSelectedReplacementItemGridColumnDefinition } from './configuration/takeoff-selected-replacement-item-grid-column-definition';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-takeoff-selected-replacement-item-grid',
  templateUrl: './takeoff-selected-replacement-item-grid.component.html',
  styleUrls: ['./takeoff-selected-replacement-item-grid.component.scss'],
  providers: [TakeoffSelectedReplacementItemGridConfig, TakeoffSelectedReplacementItemGridColumnDefinition],
})
export class TakeoffSelectedReplacementItemGridComponent implements OnInit, OnChanges, OnDestroy {
  @Input() selectedReplacementItem: EstimateLineItem = <EstimateLineItem>{ id: null };
  @Input() showMepBusy = false;

  gridOptions: MEPGridOptions;
  dataSource: DataSource;

  private readonly unsubscribe$ = new Subject<void>();

  constructor(private gridConfig: TakeoffSelectedReplacementItemGridConfig) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.editing.mode = 'cell';
  }

  ngOnChanges() {
    this.updateDataSource();
  }

  ngOnInit() {}

  updateDataSource() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [this.selectedReplacementItem ? this.selectedReplacementItem : <EstimateLineItem>{ id: null }],
      }),
    });
    const allowUpdating =
      this.selectedReplacementItem != null && this.selectedReplacementItem.sizes.length > 0 ? true : false;
    this.gridOptions.columns
      .filter((column) => column.dataField === 'sizeString')
      .forEach((column) => {
        column.allowEditing = allowUpdating;
        column.cssClass = addOrRemoveReadOnlyCSS(allowUpdating, column.cssClass);
      });
    this.gridOptions.dataSource = this.dataSource;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
