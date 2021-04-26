/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { ScrollBarResult, EntityListMocks } from '@hcworkspace/teklamep/shared/entity-list';

import * as fromPSState from '../../../../../productselector/shell/src/lib/+state/productselector-shell.reducer';
import * as fromPSShellAction from '../../../../../productselector/shell/src/lib/+state/productselector-shell.actions';
import * as mapper from './entity-mapper';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
})
export class DetailsComponent implements OnInit {
  entityDetailsLabel = 'Label';
  entityDetailsNoSelectionText = 'Please select something';
  resetEntityListSubject = new Subject<any>();

  product: any = undefined;

  showDetailProperties: DetailProperty[] = [];
  showListProperties: DetailProperty[] = [];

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
    this.showListProperties = mapper.valvesListMap;
  }

  private loadProducs() {
    // TODO: change the way products are loaded
    this.filtersStore.dispatch(fromPSShellAction.initializeFilters());
  }

  private mapEntity(category: string) {
    switch (true) {
      case category.includes('VALVE'):
        {
          this.showDetailProperties = mapper.valvesDetailsMap;
        }
        break;
      case category.includes('PUMP'):
        {
          this.showDetailProperties = mapper.pumpsDetailsMap;
        }
        break;
    }
  }

  loadCallback = (): ScrollBarResult => {
    //Temporary so we can see some imtes in the list
    const valve = EntityListMocks.parsedValve;
    var content = [valve, valve, valve, valve, valve, valve, valve, valve, valve, valve, valve];

    return { entitiesResulted: content, isNextPage: true };
  };

  selectEntity(event: any) {
    //Event triggered when we select an item from the list
  }
}
