import { Component, OnInit } from '@angular/core';
import { TypicalWbsGridConfig } from './configuration/work-breakdown-quantity-grid-config';
import { WorkBreakdownQuantityGridColumnDefinition } from './configuration/work-breakdown-quantity-grid-column-definition';
import {
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CommonModule } from '@angular/common';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'typical-wbs-grid',
  templateUrl: './work-breakdown-quantity-grid.component.html',
  styleUrls: ['./work-breakdown-quantity-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
  providers: [TypicalWbsGridConfig, WorkBreakdownQuantityGridColumnDefinition],
})
export class WorkBreakdownQuantityGridComponent implements OnInit {
  gridOptions: MEPGridOptions;
  wbsList: any[];

  constructor(private typicalWbsGridConfig: TypicalWbsGridConfig) {
    this.wbsList = <any[]>[
      {
        id: '763d34ca-ef20-42fb-d8ad-aac3d8639cf7',
        name: 'WorkBreakdown 1 on Phase A',
        quantity: 1,
        workBreakdownName: 'Phase A',
      },
      {
        id: '763d34ca-ef20-42fb-d8ad-aac3d8639c78',
        name: 'WorkBreakdown 2 on Phase A',
        quantity: 1,
        workBreakdownName: 'Phase A',
      },
    ];
    this.gridOptions = this.typicalWbsGridConfig.options;
  }

  ngOnInit() {
    this.setGridOptions();
  }

  // ngOnChanges() {
  //   if (this.gridOptions) {
  //     this.gridOptions.dataSource = new DataSource({
  //       store: new ArrayStore({
  //         key: 'id',
  //         data: this.wbsList,
  //       }),
  //     });
  //   }
  // }

  private setGridOptions() {
    if (this.gridOptions) {
      this.gridOptions.dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: this.wbsList,
        }),
      });

      this.gridOptions.editing.mode = 'cell';
      this.gridOptions.repaintChangesOnly = true;
    }
  }
}
