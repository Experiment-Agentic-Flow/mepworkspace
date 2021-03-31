/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';

import * as fromPSState from '../../../../../productselector/shell/src/lib/+state/productselector-shell.reducer';
import * as fromPSShellAction from '../../../../../productselector/shell/src/lib/+state/productselector-shell.actions';
@Component({
  selector: 'mep-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
})
export class DetailsComponent implements OnInit {

  constructor(
    private readonly filtersStore: Store<fromPSState.FiltersState>,
  ) {}

  ngOnInit(): void {
    this.loadProducs();
  }

  private loadProducs() {
    // TODO: change the way products are loaded  
    this.filtersStore.dispatch(fromPSShellAction.initializeFilters());
  }
}
