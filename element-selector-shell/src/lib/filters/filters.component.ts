// Copyright (c) Trimble Inc. All rights reserved.
import { Component, OnInit } from '@angular/core';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { Store } from '@ngrx/store';
import { UtilsService } from '@contentselectorworkspacenew/es/util';
import * as fromESShellReducer from './../+state/es-shell.reducer';
import * as fromESShellAction from './../+state/es-shell.actions';
import { disciplines } from '@contentselectorworkspacenew/es/util';
@Component({
  selector: 'contentselectorworkspacenew-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  categories: FilterItem[] = [];
  disciplines = disciplines;
  searchModeOption = 'startsWith';
  searchExprOption = 'name';
  searchTimeoutOption = 0;
  minSearchLengthOption = 0;
  showDataBeforeSearchOption = false;
  searchExprOptionItems: Array<any> = [
    {
      name: "'name'",
      value: 'name'
    },
    {
      name: "[',name', 'Category']",
      value: ['name', 'Category']
    }
  ];

  constructor(
    private filtersStore: Store<fromESShellReducer.FiltersState>,
    private productsStore: Store<fromESShellReducer.TreeViewState>,
    private readonly utilsService: UtilsService
  ) {}

  ngOnInit() {
    this.categories = this.utilsService.addFittingsCategories();
  }

  selectDiscipline(event) {
    this.filtersStore.dispatch(
      fromESShellAction.changeDiscipline({
        newDiscipline: event.selectedItem.id
      })
    );
  }

  selectFitting(event) {
    this.filtersStore.dispatch(
      fromESShellAction.changeFitting({
        newFitting: event.selectedItem.id
      })
    );
  }
}
