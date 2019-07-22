import { Component, OnInit } from '@angular/core';
import { ESState } from '../+state/es-shell.reducer';
import { Store, select } from '@ngrx/store';
import * as fromESState from '../+state/es-shell.reducer';
import { UtilsService } from '../utils/utils-service';
import { SelectableProperty } from '../utils/selectable-property';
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

  selectableProperties: SelectableProperty = {};
  properties: Property[] = [];
  sub: Subscription;

  constructor(
    private store: Store<ESState>,
    private readonly utilsService: UtilsService
  ) {}

  ngOnInit() {
    this.sub = this.store
      .pipe(select(fromESState.getCurrentFitting))
      .subscribe(async selectedData => {
        this.properties = categories.get(selectedData.fitting);
        this.selectableProperties = {};
        if (selectedData.productline) {
          this.selectableProperties = this.utilsService.getSelectableProperties(
            selectedData.fitting,
            selectedData.productline
          );
        }

        console.log(this.selectableProperties);
      });
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }
}
