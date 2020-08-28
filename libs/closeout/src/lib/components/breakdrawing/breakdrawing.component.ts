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
  selector: 'mep-breakdrawing',
  templateUrl: './breakdrawing.component.html',
  styleUrls: ['./breakdrawing.component.scss']
})
export class BreakdrawingComponent implements OnInit, OnDestroy {
  @Output() drawingBreakdownsChanged: EventEmitter<Breakdown[]> = new EventEmitter();
  alive=true;
  public dataSource$: Observable<DataSource>;
  private readonly keyFieldName = 'id';
  updatedBreakdownPayload: BreakdownPayloadModel;
  currentFilter = { key: 'auto', name: 'Immediately' };
  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test
  drawingBreakColumnWidths = {
    en: { name: 150, initialHours: 90, drawingFactor: 110, adjHours: 130, globalAdjHours: 130, totalHours: 140 },
    de: { name: 150, initialHours: 111, drawingFactor: 111, adjHours: 168, globalAdjHours: 144, totalHours: 172 },
    fr: { name: 150, initialHours: 107, drawingFactor: 130, adjHours: 156, globalAdjHours: 133, totalHours: 171 }
  };
  currentColumnWidths;
  drawingAdjHours: string;
  globalAdjHours: string;

  constructor(private closeoutFacade: CloseoutFacade, private translocoLocaleService: TranslocoLocaleService) { }

  ngOnInit() {
    this.currentColumnWidths = this.determineColumnWidths();

    this.dataSource$ = this.closeoutFacade.breakdown$.pipe(
      map(data => new DataSource({
        store: new ArrayStore({
          data: data.drawingBreakdowns.map(drawingBreakdownItem => new NewSystemBreakdownViewModel(drawingBreakdownItem)),
          key: this.keyFieldName,
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );

    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data=>{
      this.updatedBreakdownPayload = _.cloneDeep(data);
    });

    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.drawingAdjHours = this.getNumberToDisplay(data.drawingBreakdowns[0].adjHoursDisplay);
      this.globalAdjHours = this.getNumberToDisplay(data.drawingBreakdowns[0].globalAdjHoursDisplay);
     })
  }

  dataSourceUpdating(key: string, update: Partial<Pick<Breakdown, UpdatablePropertyNamesBreakdown>>) {
    const breakdownListIndex = this.updatedBreakdownPayload.drawingBreakdowns.findIndex(x => x.id === key);
    this.updatedBreakdownPayload.drawingBreakdowns[breakdownListIndex].factor = update.factor;
    this.drawingBreakdownsChanged.emit(this.updatedBreakdownPayload.drawingBreakdowns);
  }

  onEditorPreparing(e) {
    if(e.dataField === "factor" && e.parentType === "dataRow"){
      e.editorOptions.onFocusIn = function(args){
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
    let currentLangWidths = this.drawingBreakColumnWidths[baseLang]; // grab "base" language without regional specifcs at this point

    if(currentLangWidths == null || currentLangWidths == undefined) {
      currentLangWidths = this.drawingBreakColumnWidths.en; // english default
    }
    return currentLangWidths;
  }

  getNumberToDisplay(value: string): string {
    return (value[0] === '+' && value !== '+0.000')
    ? '+' + this.translocoLocaleService. localizeNumber(value, 'decimal',  undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })
    : this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  }
}
