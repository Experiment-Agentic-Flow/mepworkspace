/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';

import * as fromPSState from '../../../../../productselector/shell/src/lib/+state/productselector-shell.reducer';
import * as fromPSShellAction from '../../../../../productselector/shell/src/lib/+state/productselector-shell.actions';
import * as mapper from './entity-mapper';

@Component({
  selector: 'mep-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
})
export class DetailsComponent implements OnInit {
  entityDetailsLabel = 'Label';
  entityDetailsNoSelectionText = 'Please select something';

  product: any = undefined;

  showProperties: DetailProperty[] = [];

  constructor(
    private readonly filtersStore: Store<fromPSState.FiltersState>,
    private readonly productsStore: Store<fromPSState.ProductsState>
  ) {}

  ngOnInit(): void {
    this.loadProducs();
    this.productsStore.pipe(select(fromPSState.getSelectedProduct)).subscribe((selectedProduct) => {
      if (selectedProduct === null || selectedProduct === undefined) {
        return;
      }
      this.product = selectedProduct;
      this.mapEntity(selectedProduct.category);
    });
  }

  private loadProducs() {
    // TODO: change the way products are loaded
    this.filtersStore.dispatch(fromPSShellAction.initializeFilters());
  }

  private mapEntity(category: string) {
    switch (true) {
      case category.includes('VALVE'):
        {
          this.showProperties = mapper.valvesMap;
        }
        break;
      case category.includes('PUMP'):
        {
          this.showProperties = mapper.pumpsMap;
        }
        break;
    }
  }
}
