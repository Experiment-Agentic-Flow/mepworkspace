import { Component, OnInit } from '@angular/core';
import { ESState } from '../+state/es-shell.reducer';
import { Store } from '@ngrx/store';
import { changeUrl } from '../+state/es-shell.actions';
import { SelectedItem } from '@contentselectorworkspacenew/shared/data-access-msds';

@Component({
  selector: 'contentselectorworkspacenew-properties-table',
  templateUrl: './properties-table.component.html',
  styleUrls: ['./properties-table.component.scss']
})
export class PropertiesTableComponent implements OnInit {
  url: string;
  number = 0;
  properties: SelectedItem[] = [
    { selectedItemValue: 'test', selectedProperty: 'test' }
  ];

  constructor(private store: Store<ESState>) {}

  ngOnInit() {
    this.store
      .select('ElementSelector')
      .subscribe(result => (this.url = result.url));
  }

  onSubmit() {
    this.store.dispatch(
      changeUrl({ newUrl: 'url#' + (++this.number).toString() })
    );
  }
}
