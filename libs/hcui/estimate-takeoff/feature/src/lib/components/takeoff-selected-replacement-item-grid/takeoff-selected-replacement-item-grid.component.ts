import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { Component, Input, OnDestroy, OnInit, OnChanges } from '@angular/core';
import {
  addOrRemoveReadOnlyCSS,
  createExtensionMethods,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { TakeoffSelectedReplacementItemGridConfig } from './configuration/takeoff-selected-replacement-item-grid.config';
import { TakeoffSelectedReplacementItemGridColumnDefinition } from './configuration/takeoff-selected-replacement-item-grid-column-definition';
import { Subject } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';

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

  constructor(private gridConfig: TakeoffSelectedReplacementItemGridConfig, private stateService: StateService) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.extensionMethods = createExtensionMethods({
      loadCellLookupData: this.loadCellLookupData,
    });
  }

  ngOnChanges() {
    this.updateDataSource();
  }

  ngOnInit() {
    this.setupPriceLaborUnitEnabling();
  }

  updateDataSource() {
    console.log(this.selectedReplacementItem);
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [this.selectedReplacementItem ? this.selectedReplacementItem : <EstimateLineItem>{ id: null }],
      }),
    });
    const allowEditing =
      this.selectedReplacementItem != null &&
      this.selectedReplacementItem.sizes.length > 1 &&
      this.selectedReplacementItem.catalog !== Catalog.Custom
        ? true
        : false;
    this.gridOptions.columns
      .filter((column) => column.dataField === 'sizeString')
      .forEach((column) => {
        column.allowEditing = allowEditing;
        column.cssClass = addOrRemoveReadOnlyCSS(allowEditing, column.cssClass);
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

  loadCellLookupData = (cell: { column: { dataField: string } }) => {
    if (cell.column.dataField === 'sizeString') {
      return this.selectedReplacementItem;
    }
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
