import { Component, Input, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { TakeoffItemToReplaceGridColumnDefinition } from './configuration/takeoff-item-to-replace-grid-column-definition';
import { TakeoffItemToReplaceGridConfig } from './configuration/takeoff-item-to-replace-grid.config';
import ArrayStore from 'devextreme/data/array_store';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-takeoff-item-to-replace-grid',
  templateUrl: './takeoff-item-to-replace-grid.component.html',
  styleUrls: ['./takeoff-item-to-replace-grid.component.scss'],
  providers: [TakeoffItemToReplaceGridConfig, TakeoffItemToReplaceGridColumnDefinition],
})
export class TakeoffItemToReplaceGridComponent implements OnInit {
  gridOptions: MEPGridOptions;
  dataSource: DataSource;
  @Input() itemToReplace: EstimateLineItem;

  constructor(private gridConfig: TakeoffItemToReplaceGridConfig, private stateService: StateService) {
    this.gridOptions = this.gridConfig.options;
  }

  ngOnInit(): void {
    this.setupDatasource();
    this.setupPriceLaborUnitEnabling();
  }

  setupDatasource() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [this.itemToReplace],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  setupPriceLaborUnitEnabling() {
    this.stateService.splitPriceAndLaborUnitEnabled$.pipe(take(1)).subscribe((enabled) => {
      if (enabled) {
        this.gridOptions.columns = this.gridOptions.columns.filter((column) => column.dataField !== 'priceLaborUnit');
      } else {
        this.gridOptions.columns = this.gridOptions.columns.filter(
          (column) => column.dataField !== 'priceQuantity' && column.dataField !== 'laborQuantity'
        );
      }
    });
  }
}
