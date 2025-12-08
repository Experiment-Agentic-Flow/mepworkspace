import { Component, Input, OnDestroy, OnInit, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { TakeoffSelectedReplacementAssemblyGridConfig } from './configuration/takeoff-selected-replacement-assembly-grid.config';
import { TakeoffSelectedReplacementAssemblyGridColumnDefinition } from './configuration/takeoff-selected-replacement-assembly-grid-column-definition';
import { Subject } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-takeoff-selected-replacement-assembly-grid',
  templateUrl: './takeoff-selected-replacement-assembly-grid.component.html',
  styleUrls: ['./takeoff-selected-replacement-assembly-grid.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    SharedUserInterfaceMepGridModule,
  ],
  providers: [TakeoffSelectedReplacementAssemblyGridConfig, TakeoffSelectedReplacementAssemblyGridColumnDefinition],
})
export class TakeoffSelectedReplacementAssemblyGridComponent implements OnInit, OnChanges, OnDestroy {
  @Input() selectedReplacementAssembly: EstimateLineItem = <EstimateLineItem>{ id: null };
  @Input() showMepBusy = false;

  gridOptions: MEPGridOptions;
  dataSource: DataSource;

  private readonly unsubscribe$ = new Subject<void>();

  constructor(private gridConfig: TakeoffSelectedReplacementAssemblyGridConfig) {
    this.gridOptions = this.gridConfig.options;
  }

  ngOnChanges() {
    this.updateDataSource();
  }

  ngOnInit() {
    this.updateDataSource();
  }

  updateDataSource() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [this.selectedReplacementAssembly ? this.selectedReplacementAssembly : <EstimateLineItem>{ id: null }],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}