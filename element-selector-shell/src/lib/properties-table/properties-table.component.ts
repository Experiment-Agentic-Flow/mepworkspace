import { Component, OnInit } from '@angular/core';
import { ESState } from '../+state/es-shell.reducer';
import { Store, select } from '@ngrx/store';
import * as fromESState from '../+state/es-shell.reducer';
import { UtilsService } from '../utils/utils-service';
import { SelectableProperty } from '../utils/selectable-property';
import { Property } from 'libs/shared/data-access-msds/src/lib/models/property';
import { Subscription } from 'rxjs';
import { SelectableItem } from '../utils/selectable-item';

@Component({
  selector: 'contentselectorworkspacenew-properties-table',
  templateUrl: './properties-table.component.html',
  styleUrls: ['./properties-table.component.scss']
})
export class PropertiesTableComponent implements OnInit {
  isContentOnList = true;
  url: string;
  number = 0;

  selectableProperties: SelectableProperty[] = [];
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
        this.properties = this.utilsService.categories.get(
          selectedData.fitting
        );
        this.selectableProperties = await this.utilsService.getSelectableProperties(
          selectedData.fitting,
          selectedData.productline
        );
      });
  }

  getArrayFromASet(prop: Property): Array<SelectableItem> {
    return Array.from(this.selectableProperties[prop.propertyName]);
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  triggerBtnView() {
    if (this.isContentOnList == true) {
      this.isContentOnList = false;
    } else {
      this.isContentOnList = true;
    }
  }
}
