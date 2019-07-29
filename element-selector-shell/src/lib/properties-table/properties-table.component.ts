import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as fromESState from '../+state/es-shell.reducer';
import { SelectableProperties } from '@contentselectorworkspacenew/es/util';
import { Property } from 'libs/shared/data-access-msds/src/lib/models/property';
import { Subscription } from 'rxjs';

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
    console.log(this.selectedProperties);
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }
}
