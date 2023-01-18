import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import {
  Breakdown,
  BreakdownPayloadModel,
  CloseoutFacade,
  NewSystemBreakdownViewModel,
  UpdatablePropertyNamesBreakdown,
} from '@hcworkspace/hcui/closeout/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { getBrowserCultureLang, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import cloneDeep from 'lodash/cloneDeep';
import { Observable } from 'rxjs';
import { map, takeWhile, withLatestFrom } from 'rxjs/operators';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

@Component({
  selector: 'mep-breakdrawing',
  templateUrl: './breakdrawing.component.html',
  styleUrls: ['./breakdrawing.component.scss'],
})
export class BreakdrawingComponent implements OnInit, OnDestroy {
  @Output() drawingBreakdownsChanged: EventEmitter<Breakdown[]> = new EventEmitter();
  alive = true;
  public dataSource$: Observable<DataSource>;
  private readonly keyFieldName = 'id';
  updatedBreakdownPayload: BreakdownPayloadModel;
  currentFilter = { key: 'auto', name: 'Immediately' };
  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test
  drawingBreakColumnWidths = {
    en: { name: 150, initialHours: 90, drawingFactor: 110, adjHours: 130, globalAdjHours: 130, totalHours: 140 },
    de: { name: 150, initialHours: 111, drawingFactor: 111, adjHours: 168, globalAdjHours: 144, totalHours: 172 },
    fr: { name: 150, initialHours: 107, drawingFactor: 130, adjHours: 156, globalAdjHours: 133, totalHours: 171 },
  };
  currentColumnWidths;
  drawingAdjHours: string;
  globalAdjHours: string;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private translocoLocaleService: TranslocoLocaleService,
    private translocoService: TranslocoService,
    private stateService: CloseoutStateService
  ) {}

  ngOnInit() {
    this.currentColumnWidths = this.determineColumnWidths();

    this.dataSource$ = this.closeoutFacade.breakdown$.pipe(
      map(
        (data) =>
          new DataSource({
            store: new ArrayStore({
              data: this.sortBreakdownsByName(data.drawingBreakdowns).map(
                (drawingBreakdownItem) => new NewSystemBreakdownViewModel(drawingBreakdownItem)
              ),
              key: this.keyFieldName,
              onUpdating: (key, update) => this.dataSourceUpdating(key, update),
            }),
          })
      )
    );

    this.closeoutFacade.breakdown$
      .pipe(
        withLatestFrom(this.stateService.allDrawings$, this.stateService.selectedEstimatePhysicalDrawings$),
        takeWhile(() => this.alive)
      )
      .subscribe(([data, allDrawings, physicalDrawings]) => {
        let drawing: Drawing;
        let physicalDrawing: PhysicalDrawing;
        const breakdown = { ...data };
        const newDrawingBreakdowns = [...breakdown.drawingBreakdowns];
        for (let index = 0; index < breakdown.drawingBreakdowns.length; index++) {
          if (physicalDrawings.length > 0) {
            //get drawings from physical drawings when line item has 3D Model origin
            physicalDrawing = physicalDrawings.find(
              (physicalDrawing) => physicalDrawing.id === breakdown.drawingBreakdowns[index].drawingId
            );
          }
          drawing = allDrawings.find((drawing) => drawing.id === breakdown.drawingBreakdowns[index].drawingId);

          // set No Drawingname if the drawing was deleted
          const newDrawingBreakdown = { ...breakdown.drawingBreakdowns[index] };
          newDrawingBreakdown.name = physicalDrawing
            ? physicalDrawing.name
            : drawing
            ? drawing.name
            : this.translocoService.translate('estimateTakeoff.grid.noDrawing');
          newDrawingBreakdowns[index] = newDrawingBreakdown;
        }
        breakdown.drawingBreakdowns = newDrawingBreakdowns;
        this.updatedBreakdownPayload = cloneDeep(breakdown);
      });
      this.closeoutFacade.updateBreakdownState(this.updatedBreakdownPayload);
  }

  dataSourceUpdating(key: string, update: Partial<Pick<Breakdown, UpdatablePropertyNamesBreakdown>>) {
    const breakdownListIndex = this.updatedBreakdownPayload.drawingBreakdowns.findIndex((x) => x.id === key);
    this.updatedBreakdownPayload.drawingBreakdowns[breakdownListIndex].factor = update.factor;
    this.drawingBreakdownsChanged.emit(this.updatedBreakdownPayload.drawingBreakdowns);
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
    let currentLangWidths = this.drawingBreakColumnWidths[baseLang]; // grab "base" language without regional specifcs at this point

    if (currentLangWidths == null || currentLangWidths == undefined) {
      currentLangWidths = this.drawingBreakColumnWidths.en; // english default
    }
    return currentLangWidths;
  }

  sortBreakdownsByName(wbsBreakdowns: Breakdown[]) {
    const sortFn = (a: Breakdown, b: Breakdown) => {
      if (a.name == null) {
        return -1;
      } else if (b.name == null) {
        return 1;
      }
      return a.name.localeCompare(b.name);
    };
    const sortedWbsBreakdowns = [...wbsBreakdowns];
    return sortedWbsBreakdowns.sort(sortFn);
  }
}
