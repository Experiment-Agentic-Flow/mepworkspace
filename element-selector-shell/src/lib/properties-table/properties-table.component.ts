import { Component, OnInit } from '@angular/core';
import { ESState } from '../+state/es-shell.reducer';
import { Store, select } from '@ngrx/store';
import { changeUrl } from '../+state/es-shell.actions';
import {
  SelectedItem,
  Property
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as fromESState from '../+state/es-shell.reducer';
import { Utils } from '../utils';

@Component({
  selector: 'contentselectorworkspacenew-properties-table',
  templateUrl: './properties-table.component.html',
  styleUrls: ['./properties-table.component.scss']
})
export class PropertiesTableComponent implements OnInit {
  url: string;
  number = 0;
  propertiesList: Property[] = [];

  properties: SelectedItem[] = [
    { selectedItemValue: 'test', selectedProperty: 'test' }
  ];

  selectableProperties: Array<SelectedItem[]>;
  properties1: SelectedItem[] = [
    { selectedItemValue: 'test1', selectedProperty: 'test1' },
    { selectedItemValue: 'test2', selectedProperty: 'test2' },
    { selectedItemValue: 'test3', selectedProperty: 'test3' },
    { selectedItemValue: 'test4', selectedProperty: 'test4' }
  ];

  properties2: SelectedItem[] = [
    { selectedItemValue: 'prop1', selectedProperty: 'prop1' },
    { selectedItemValue: 'prop2', selectedProperty: 'prop2' }
  ];

  properties3: SelectedItem[] = [
    { selectedItemValue: 'diameter1', selectedProperty: 'diameter1' },
    { selectedItemValue: 'diameter2', selectedProperty: 'diameter2' },
    { selectedItemValue: 'diameter3', selectedProperty: 'diameter3' }
  ];

  constructor(private store: Store<ESState>) {}

  ngOnInit() {
    // TODO : unsubscribe
    this.store
      .select('ElementSelector')
      .subscribe(result => (this.url = result.url));

    // TODO : unsubscribe
    this.store
      .pipe(select(fromESState.getCurrentFitting))
      .subscribe(selectedData => {
        this.propertiesList = Utils.categories.get(selectedData.fitting);
      });

    this.selectableProperties = [
      this.properties1,
      this.properties2,
      this.properties3
    ];
  }

  onSubmit() {
    this.store.dispatch(
      changeUrl({ newUrl: 'url#' + (++this.number).toString() })
    );
  }
}
