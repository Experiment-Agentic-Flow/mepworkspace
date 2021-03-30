/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ViewChild } from '@angular/core';
import { DataAccessMsdsService, Manufacturer } from '@hcworkspace/teklamep/shared/data-access-msds';
import * as util from '@hcworkspace/teklamep/productselector/util';
import { Store, select } from '@ngrx/store';
import CustomStore from 'devextreme/data/custom_store';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { nameof } from '@hcworkspace/teklamep/shared/utils/nameof';

import * as fromPSState from '../../../../../productselector/shell/src/lib/+state/productselector-shell.reducer';
import * as fromPSShellAction from '../../../../../productselector/shell/src/lib/+state/productselector-shell.actions';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
@Component({
  selector: 'mep-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
})
export class DetailsComponent implements OnInit {

  constructor(
    private readonly productStore: Store<fromPSState.ProductsState>,
    private readonly filtersStore: Store<fromPSState.FiltersState>,
  ) {}

  ngOnInit(): void {
    this.tryLoadEditProduct();
    console.log("Details page init");
  }

  private tryLoadEditProduct() {
    if (UserConfig.TrimbleIdForEdit) {
      this.productStore.dispatch(
        fromPSShellAction.loadEditProduct({
          trimbleId: UserConfig.TrimbleIdForEdit
        })
      );
    } else {
      this.filtersStore.dispatch(fromPSShellAction.initializeFilters());
    }
  }
}
