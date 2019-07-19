import { Component, OnInit } from '@angular/core';
import { ESState } from '../+state/es-shell.reducer';
import { Store, select } from '@ngrx/store';
import * as fromESState from '../+state/es-shell.reducer';
import { UtilsService } from '../utils/utils-service';
import { SelectablePropertyArray } from '../utils/selectable-property';
import { Property } from 'libs/shared/data-access-msds/src/lib/models/property';
import { Subscription } from 'rxjs';
import { SelectableItem } from '../utils/selectable-item';

@Component({
  selector: 'contentselectorworkspacenew-properties-table',
  templateUrl: './properties-table.component.html',
  styleUrls: ['./properties-table.component.scss']
})
export class PropertiesTableComponent implements OnInit {
  url: string;
  number = 0;

  selectableProperties: SelectablePropertyArray = {};
  properties: Property[] = [];
  sub: Subscription;

  constructor(
    private store: Store<ESState>,
    private readonly utilsService: UtilsService
  ) {}

  ngOnInit() {
    this.sub = this.store
      .pipe(select(fromESState.getCurrentFitting))
      .subscribe(selectedData => {
        this.properties = this.utilsService.categories.get(
          selectedData.fitting
        );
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
