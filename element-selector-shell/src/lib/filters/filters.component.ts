import { Component, OnInit } from '@angular/core';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { Store } from '@ngrx/store';
import * as fromESShellReducer from './../+state/es-shell.reducer';
import * as fromESShellAction from './../+state/es-shell.actions';
@Component({
  selector: 'contentselectorworkspacenew-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  categories: FilterItem[] = [
    { id: 'BEND', name: 'Bend' },
    { id: 'FLOWPATH', name: 'Flowpath' },
    { id: 'COUPLING', name: 'Coupling' },
    { id: 'ENDPIECE', name: 'EndPiece' }
  ];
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

  constructor(private store: Store<fromESShellReducer.ESState>) {}

  ngOnInit() {
    this.store.dispatch(
      fromESShellAction.initialLoad({
        newDiscipline: this.disciplines[0].id,
        newFitting: this.categories[0].id
      })
    );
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
