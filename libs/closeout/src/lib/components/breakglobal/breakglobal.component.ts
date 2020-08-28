import { Component, OnInit, Output, EventEmitter, OnDestroy, Input } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { map, takeWhile } from "rxjs/operators";
import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { CloseoutFacade, UpdatablePropertyNamesGlobalFactors } from '@hcworkspace/hcui/closeout/data-access';
import { GlobalFactors, BreakdownPayloadModel, NewGlobalFactorsViewModel } from '@hcworkspace/hcui/closeout/data-access';
@Component({
  selector: 'mep-breakglobal',
  templateUrl: './breakglobal.component.html',
  styleUrls: ['./breakglobal.component.scss']
})
export class BreakglobalComponent implements OnInit, OnDestroy {
  @Input() subSectionShown: boolean;
  @Output() globalFactorsChanged: EventEmitter<GlobalFactors[]> = new EventEmitter();
  alive = true;
  public dataSource$: Observable<DataSource>;
  private readonly keyFieldName = 'id';
  updatedBreakdownPayload: BreakdownPayloadModel;
  currentFilter = { key: 'auto', name: 'Immediately' };
  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test
  currentColumnWidths;
  globalBreakColumnWidths = {
    en: { initialHours: 90, globalFactor: 95, globalAdjHours: 130, totalGlobalHours: 130 },
    de: { initialHours: 111, globalFactor: 107, globalAdjHours: 145, totalGlobalHours: 158 },
    fr: { initialHours: 107, globalFactor: 100, globalAdjHours: 133, totalGlobalHours: 158 }
  }
  globalAdjHours: string;

  constructor(private closeoutFacade: CloseoutFacade, private translocoLocaleService: TranslocoLocaleService) { }

  ngOnInit() {
    this.currentColumnWidths = this.determineColumnWidths();

    this.dataSource$ = this.closeoutFacade.breakdown$.pipe(
      map(data => new DataSource({
        store: new ArrayStore({
          data: data.globalFactors.map(globalFactorItem => new NewGlobalFactorsViewModel(globalFactorItem)),
          key: this.keyFieldName,
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );

    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.updatedBreakdownPayload = _.cloneDeep(data);;
    });

    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.globalAdjHours = this.getNumberToDisplay(data.globalFactors[0].globalAdjHoursDisplay);
     })
  }

  dataSourceUpdating(key: string, update: Partial<Pick<GlobalFactors, UpdatablePropertyNamesGlobalFactors>>) {
    //const breakdownListIndex = this.updatedBreakdownPayload.globalFactors.findIndex(x => x.id === key);
    this.updatedBreakdownPayload.globalFactors[0].globalFactor = update.globalFactor;
    this.globalFactorsChanged.emit(this.updatedBreakdownPayload.globalFactors);
  }

  onEditorPreparing(e) {
    if (e.dataField === "globalFactor" && e.parentType === "dataRow") {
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
    let currentLangWidths = this.globalBreakColumnWidths[baseLang]; // grab "base" language without regional specifcs at this point

    if(currentLangWidths == null || currentLangWidths == undefined) {
      currentLangWidths = this.globalBreakColumnWidths.en; // english default
    }
    return currentLangWidths;
  }

  getNumberToDisplay(value: string): string {
    return (value[0] === '+' && value !== '+0.000')
    ? '+' + this.translocoLocaleService. localizeNumber(value, 'decimal',  undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })
    : this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  }
}
