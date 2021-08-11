import { Component, EventEmitter, OnInit, Output, OnDestroy } from '@angular/core';
import {
  Breakdown,
  BreakdownPayloadModel,
  CloseoutFacade,
  NewSystemBreakdownViewModel,
  UpdatablePropertyNamesBreakdown,
} from '@hcworkspace/hcui/closeout/data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import { takeWhile, map } from 'rxjs/operators';
import * as _ from 'lodash';

@Component({
  selector: 'mep-break-work-breakdown-structure',
  templateUrl: './break-work-breakdown-structure.component.html',
  styleUrls: ['./break-work-breakdown-structure.component.scss'],
})
export class BreakWorkBreakdownStructureComponent implements OnInit, OnDestroy {
  @Output() wbsBreakdownsChanged: EventEmitter<Breakdown[]> = new EventEmitter();

  alive = true;
  dataSource$: Observable<DataSource>;
  updatedBreakdownPayload: BreakdownPayloadModel;
  drawingAdjHours: string;
  globalAdjHours: string;
  private readonly keyFieldName = 'id';
  currentFilter = { key: 'auto', name: 'Immediately' };
  currentColumnWidths;
  wbsBreakColumnWidths = {
    en: { name: 150, initialHours: 90, wbsFactor: 170, adjHours: 190, globalAdjHours: 130, totalHours: 190 },
    de: { name: 150, initialHours: 111, wbsFactor: 170, adjHours: 190, globalAdjHours: 130, totalHours: 190 },
    fr: { name: 150, initialHours: 107, wbsFactor: 170, adjHours: 190, globalAdjHours: 130, totalHours: 190 },
  };
  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test

  constructor(private closeoutFacade: CloseoutFacade) {}

  ngOnInit() {
    this.currentColumnWidths = this.determineColumnWidths();

    this.dataSource$ = this.closeoutFacade.breakdown$.pipe(
      map(
        (data) =>
          new DataSource({
            store: new ArrayStore({
              data: this.sortByName(data.wbsBreakdowns).map((wbsBreakdownItem) => new NewSystemBreakdownViewModel(wbsBreakdownItem)),
              key: this.keyFieldName,
              onUpdating: (key, update) => this.dataSourceUpdating(key, update),
            }),
          })
      )
    );

    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe((data) => {
      this.updatedBreakdownPayload = _.cloneDeep(data);
    });
  }

  dataSourceUpdating(key: string, update: Partial<Pick<Breakdown, UpdatablePropertyNamesBreakdown>>) {
    const breakdownListIndex = this.updatedBreakdownPayload.wbsBreakdowns.findIndex((x) => x.id === key);
    this.updatedBreakdownPayload.wbsBreakdowns[breakdownListIndex].factor = update.factor;
    this.wbsBreakdownsChanged.emit(this.updatedBreakdownPayload.wbsBreakdowns);
  }

  onEditorPreparing(e) {
    if (e.dataField === 'factor' && e.parentType === 'dataRow') {
      e.editorOptions.onFocusIn = function (args) {
        args.element.querySelector('.dx-texteditor-input').select();
      };
    }
  }

  determineColumnWidths(): object {
    const language = this._getBrowserCultureLang().toLowerCase();
    const dashIndex = language.indexOf('-');

    const baseLang = dashIndex === -1 ? language : language.substr(0, dashIndex);
    let currentLangWidths = this.wbsBreakColumnWidths[baseLang]; // grab "base" language without regional specifcs at this point

    if (currentLangWidths == null) {
      currentLangWidths = this.wbsBreakColumnWidths.en; // english default
    }
    return currentLangWidths;
  }

  sortByName(wbsBreakdowns: Breakdown[]) {
    return this.sortBreakdowns(wbsBreakdowns);
  }

  sortBreakdowns(wbsBreakdowns: Breakdown[]) {
    const sortFn = (a: Breakdown, b: Breakdown) => {
      if (a.name == null) {
        return -1;
      } else if (b.name == null) {
        return 1;
      }
      return a.name.localeCompare(b.name);
    };
    return wbsBreakdowns.sort(sortFn);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
