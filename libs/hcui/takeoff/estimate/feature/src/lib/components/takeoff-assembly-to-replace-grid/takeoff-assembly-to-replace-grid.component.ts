import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { TakeoffAssemblyToReplaceGridColumnDefinition } from './configuration/takeoff-assembly-to-replace-grid-column-definition';
import { TakeoffAssemblyToReplaceGridConfig } from './configuration/takeoff-assembly-to-replace-grid.config';
import ArrayStore from 'devextreme/data/array_store';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-takeoff-assembly-to-replace-grid',
  templateUrl: './takeoff-assembly-to-replace-grid.component.html',
  styleUrls: ['./takeoff-assembly-to-replace-grid.component.scss'],
  imports: [SharedUserInterfaceMepGridModule],
  providers: [TakeoffAssemblyToReplaceGridConfig, TakeoffAssemblyToReplaceGridColumnDefinition],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class TakeoffAssemblyToReplaceGridComponent implements OnInit {
  gridOptions: MEPGridOptions;
  dataSource: DataSource;
  @Input() assemblyToReplace: EstimateLineItem;

  private gridConfig = inject(TakeoffAssemblyToReplaceGridConfig);

  constructor() {
    this.gridOptions = this.gridConfig.options;
  }

  ngOnInit(): void {
    this.setupDatasource();
  }

  setupDatasource() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [this.assemblyToReplace],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }
}
