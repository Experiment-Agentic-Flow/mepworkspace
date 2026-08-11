import { Component, EventEmitter, OnInit, Output, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import {
  Breakdown,
  BreakdownPayloadModel,
  CloseoutFacade,
  NewSystemBreakdownViewModel,
  UpdatablePropertyNamesBreakdown,
} from '@hcworkspace/hcui/closeout/data-access';
import { getBrowserCultureLang } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

@Component({
  selector: 'mep-break-work-breakdown-structure',
  templateUrl: './break-work-breakdown-structure.component.html',
  styleUrls: ['./break-work-breakdown-structure.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BreakWorkBreakdownStructureComponent implements OnInit, OnDestroy {
  @Output() wbsBreakdownsChanged: EventEmitter<Breakdown[]> = new EventEmitter();

  private readonly unsubscribe$ = new Subject<void>();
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

  workBreakdownTrees: WorkBreakdownTree[] = [];
  selectedBreakdown: string;

  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test

  constructor(
    private closeoutFacade: CloseoutFacade,
    private hcuiEstimatesApi: HcuiEstimatesApi
  ) {}

  ngOnInit() {
    this.currentColumnWidths = this.determineColumnWidths();

    this.dataSource$ = this.closeoutFacade.breakdown$.pipe(
      map(
        (data) =>
          new DataSource({
            store: new ArrayStore({
              data: data.wbsBreakdowns
                .filter((wbs) => wbs.treeName === data.selectedBreakdown)
                .map((wbsBreakdownItem) => new NewSystemBreakdownViewModel(wbsBreakdownItem)),
              key: this.keyFieldName,
              onUpdating: (key, update) => this.dataSourceUpdating(key, update),
            }),
          })
      )
    );

    this.closeoutFacade.breakdown$.pipe(takeUntil(this.unsubscribe$)).subscribe((data) => {
      this.updatedBreakdownPayload = cloneDeep(data);
      this.selectedBreakdown = data.selectedBreakdown;
    });

    this.hcuiEstimatesApi.estimateWbsTreeList$.pipe(takeUntil(this.unsubscribe$)).subscribe((wbsTreeList) => {
      this.workBreakdownTrees = wbsTreeList;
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
  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
