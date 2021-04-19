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
  public dataSource$: Observable<DataSource>;
  private readonly keyFieldName = 'id';
  updatedBreakdownPayload: BreakdownPayloadModel;
  currentFilter = { key: 'auto', name: 'Immediately' };
  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test
  wbsBreakColumnWidths = {
    en: { name: 150, initialHours: 90, wbsFactor: 170, adjHours: 190, globalAdjHours: 130, totalHours: 190 },
    de: { name: 150, initialHours: 111, wbsFactor: 111, adjHours: 168, globalAdjHours: 144, totalHours: 172 },
    fr: { name: 150, initialHours: 107, wbsFactor: 130, adjHours: 156, globalAdjHours: 133, totalHours: 171 },
  };
  currentColumnWidths;
  drawingAdjHours: string;
  globalAdjHours: string;
  constructor(private closeoutFacade: CloseoutFacade) {}

  ngOnInit() {
    this.currentColumnWidths = this.determineColumnWidths();

    this.dataSource$ = this.closeoutFacade.breakdown$.pipe(
      map(
        (data) =>
          new DataSource({
            store: new ArrayStore({
              data: data.wbsBreakdowns.map(
                (wbsBreakdownItem) => new NewSystemBreakdownViewModel(wbsBreakdownItem)
              ),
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

  ngOnDestroy() {
    this.alive = false;
  }

  determineColumnWidths(): object {
    const language = this._getBrowserCultureLang().toLowerCase();
    let dashIndex = language.indexOf('-');

    let baseLang = dashIndex == -1 ? language : language.substr(0, dashIndex);
    let currentLangWidths = this.wbsBreakColumnWidths[baseLang]; // grab "base" language without regional specifcs at this point

    if (currentLangWidths == null || currentLangWidths == undefined) {
      currentLangWidths = this.wbsBreakColumnWidths.en; // english default
    }
    return currentLangWidths;
  }
}
