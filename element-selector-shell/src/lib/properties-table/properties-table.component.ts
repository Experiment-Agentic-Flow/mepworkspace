import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as fromESState from '../+state/es-shell.reducer';
import { SelectableProperties } from '@contentselectorworkspacenew/es/util';
import { Subscription } from 'rxjs';
import { Property } from '@contentselectorworkspacenew/shared/data-access-msds';

@Component({
  selector: 'contentselectorworkspacenew-properties-table',
  templateUrl: './properties-table.component.html',
  styleUrls: ['./properties-table.component.scss']
})
export class PropertiesTableComponent implements OnInit {
  url: string;
  number = 0;

  selectableProperties: SelectableProperties = {};
  selectedProperties: Array<string>;
  properties: Property[];
  sub: Subscription;
  noPlsMessage = 'No product line selected';
  noResultsMessage = 'No results';

  constructor(private store: Store<fromESState.SelectablePropertiesState>) {}

  ngOnInit() {
    this.sub = this.store
      .pipe(select(fromESState.getSelectablePropertiesList))
      .subscribe(data => {
        this.properties = data.selectablePropertiesHeader;
        this.selectableProperties = data.selectablePropertiesContent;
        this.selectedProperties = new Array(this.properties.length);
      });
  }

  selectProperty(event, propertyIndex) {
    this.selectedProperties[propertyIndex] = event.itemData.selectedItemValue;
  }

  isNotPlsSelected(propertyName) {
    return (
      !this.selectableProperties[propertyName] ||
      (this.selectableProperties[propertyName] &&
        this.selectableProperties[propertyName].length < 1)
    );
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }
}
