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
  categories: FilterItem[];
  disciplines: FilterItem[];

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
    this.categories = [
      { id: 'BEND', name: 'Bend' },
      { id: 'FLOWPATH', name: 'Flowpath' },
      { id: 'COUPLING', name: 'Coupling' },
      { id: 'ENDPIECE', name: 'EndPiece' }
    ];

    this.disciplines = [
      {
        id: 'PIPING',
        name: 'Piping'
      }
    ];
  }

  selectDiscipline(event) {
    this.store.dispatch(
      fromESShellAction.changeDisciplineAction({
        newDiscipline: event.selectedItem.id
      })
    );
  }

  selectFitting(event) {
    this.store.dispatch(
      fromESShellAction.changeFittingAction({
        newFitting: event.selectedItem.id
      })
    );
  }
}
