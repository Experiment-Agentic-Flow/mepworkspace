import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as fromESState from '../+state/es-shell.reducer';
import { UtilsService } from '@contentselectorworkspacenew/es/util';
import { SelectableProperties } from '@contentselectorworkspacenew/es/util';
import { Property } from 'libs/shared/data-access-msds/src/lib/models/property';
import { Subscription } from 'rxjs';
import { categories } from '@contentselectorworkspacenew/es/util';

@Component({
  selector: 'contentselectorworkspacenew-properties-table',
  templateUrl: './properties-table.component.html',
  styleUrls: ['./properties-table.component.scss']
})
export class PropertiesTableComponent implements OnInit {
  url: string;
  number = 0;

  selectableProperties: SelectableProperties = {};
  properties: Property[];
  sub: Subscription;

  constructor(
    private store: Store<fromESState.SelectablePropertiesState>,
    private readonly utilsService: UtilsService
  ) {}

  ngOnInit() {
    this.sub = this.store
      .pipe(select(fromESState.getSelectablePropertiesList))
      .subscribe(data => {
        this.properties = data.selectablePropertiesHeader;
        this.selectableProperties = data.selectablePropertiesContent;
      });

    /*
    this.sub = this.store
      .pipe(select(fromESState.))
      .subscribe(async selectedData => {
        this.properties = categories.get(selectedData.fitting);
        this.selectableProperties = {};
        this.selectableProperties = await this.utilsService.getSelectableProperties(
          selectedData.fitting,
          selectedData.productline
        );
      });*/
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }
}
