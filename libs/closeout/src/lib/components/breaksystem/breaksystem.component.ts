import { Component, OnInit, Output, EventEmitter, OnDestroy } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { map, takeWhile } from "rxjs/operators";
import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { CloseoutFacade, UpdatablePropertyNamesBreakdown } from '@hcworkspace/hcui/closeout/data-access';
import { Breakdown, BreakdownPayloadModel, NewSystemBreakdownViewModel } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-breaksystem',
  templateUrl: './breaksystem.component.html',
  styleUrls: ['./breaksystem.component.scss']
})
export class BreaksystemComponent implements OnInit, OnDestroy {
  @Output() systemBreakdownsChanged: EventEmitter<Breakdown[]> = new EventEmitter();
  alive = true;
  public dataSource$: Observable<DataSource>;
  private readonly keyFieldName = 'id';
  updatedBreakdownPayload: BreakdownPayloadModel;
  currentFilter = { key: 'auto', name: 'Immediately' };
  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test
  currentColumnWidths;
  systemBreakColumnWidths = {
    en: { name: 150, initialHours: 90, systemFactor: 95, adjHours: 120, globalAdjHours: 130, totalHours: 130 },
    de: { name: 150, initialHours: 111, systemFactor: 94, adjHours: 145, globalAdjHours: 144, totalHours: 150 },
    fr: { name: 150, initialHours: 107, systemFactor: 112, adjHours: 156, globalAdjHours: 133, totalHours: 171 }
  }
  systemAdjHours: string;
  globalAdjHours: string;

  constructor(private closeoutFacade: CloseoutFacade, private translocoLocaleService: TranslocoLocaleService) { }

  ngOnInit() {
    this.currentColumnWidths = this.determineColumnWidths();

    this.dataSource$ = this.closeoutFacade.breakdown$.pipe(
      map(data => new DataSource({
        store: new ArrayStore({
          data: data.systemBreakdowns.map(systemBreakdownItem => new NewSystemBreakdownViewModel(systemBreakdownItem)),
          key: this.keyFieldName,
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );

    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.updatedBreakdownPayload = _.cloneDeep(data);
    });

    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.systemAdjHours = this.getNumberToDisplay(data.systemBreakdowns[0].adjHoursDisplay);
      this.globalAdjHours = this.getNumberToDisplay(data.systemBreakdowns[0].globalAdjHoursDisplay);
     })
  }

  dataSourceUpdating(key: string, update: Partial<Pick<Breakdown, UpdatablePropertyNamesBreakdown>>) {
    const breakdownListIndex = this.updatedBreakdownPayload.systemBreakdowns.findIndex(x => x.id === key);
    this.updatedBreakdownPayload.systemBreakdowns[breakdownListIndex].factor = update.factor;
    this.systemBreakdownsChanged.emit(this.updatedBreakdownPayload.systemBreakdowns);
  }

  onEditorPreparing(e) {
    if (e.dataField === "factor" && e.parentType === "dataRow") {
      e.editorOptions.onFocusIn = function (args) {
        args.element.querySelector('.dx-texteditor-input').select();
      }
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }

  determineColumnWidths(): object {
    const language = this._getBrowserCultureLang().toLowerCase();
    let dashIndex = language.indexOf('-');

    let baseLang = dashIndex == -1 ? language : language.substr(0,dashIndex);
    let currentLangWidths = this.systemBreakColumnWidths[baseLang]; // grab "base" language without regional specifcs at this point

    if(currentLangWidths == null || currentLangWidths == undefined) {
      currentLangWidths = this.systemBreakColumnWidths.en; // english default
    }
    return currentLangWidths;
  }

  getNumberToDisplay(value: string): string {
    return (value[0] === '+' && value !== '+0.000')
    ? '+' + this.translocoLocaleService. localizeNumber(value, 'decimal',  undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })
    : this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  }
}
