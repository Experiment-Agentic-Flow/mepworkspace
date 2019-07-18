import { Component, OnInit } from '@angular/core';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { Store } from '@ngrx/store';
import { UtilsService } from '../utils/utils-service';
import * as fromESShellReducer from './../+state/es-shell.reducer';
import * as fromESShellAction from './../+state/es-shell.actions';
@Component({
  selector: 'contentselectorworkspacenew-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  categories: FilterItem[] = [];

  disciplines: FilterItem[] = [
    {
      id: 'PIPING',
      name: 'Piping'
    }
  ];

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
    private store: Store<fromESShellReducer.ESState>,
    private readonly utilsService: UtilsService
  ) {}

  ngOnInit() {
    this.categories = this.utilsService.addFittingsCategories();
    /* this.store.dispatch(
      fromESShellAction.initialLoad({
        newDiscipline: this.disciplines[0].id,
        newFitting: this.categories[0].id
      })
    );*/
  }

  selectDiscipline(event) {
    this.store.dispatch(
      fromESShellAction.changeDiscipline({
        newDiscipline: event.selectedItem.id
      })
    );
  }

  selectFitting(event) {
    this.store.dispatch(
      fromESShellAction.changeFitting({
        newFitting: event.selectedItem.id
      })
    );
  }
}
