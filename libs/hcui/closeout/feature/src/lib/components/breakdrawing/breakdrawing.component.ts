import { Component, EventEmitter, OnDestroy, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import {
  Breakdown,
  BreakdownPayloadModel,
  CloseoutFacade,
  NewSystemBreakdownViewModel,
  UpdatablePropertyNamesBreakdown,
} from '@hcworkspace/hcui/closeout/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { getBrowserCultureLang, TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { cloneDeep } from 'lodash';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

@Component({
  selector: 'mep-breakdrawing',
  templateUrl: './breakdrawing.component.html',
  styleUrls: ['./breakdrawing.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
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
    private translocoService: TranslocoService,
    private drawingsApi: DrawingsApi,
    private hcuiEstimatesApi: HcuiEstimatesApi
  ) {}

  ngOnInit() {
    this.currentColumnWidths = this.determineColumnWidths();

    this.dataSource$ = this.closeoutFacade.breakdown$.pipe(
      withLatestFrom(this.drawingsApi.allActiveDrawings$, this.hcuiEstimatesApi.selectedEstimatePhysicalDrawings$),
      map(
        // This code changes the state directly
        // While incorrect it would require a full refactor
        // As such the code was maintained as close to the original
        ([breakdown, allActiveDrawings, physicalDrawings]) => {
          let drawing: Drawing;
          let physicalDrawing: PhysicalDrawing;
          const clonedData = cloneDeep(breakdown);
          clonedData.drawingBreakdowns.forEach((drawingBreakdown) => {
            if (physicalDrawings.length > 0) {
              //get drawings from physical drawings when line item has 3D Model origin
              physicalDrawing = physicalDrawings.find(
                (physicalDrawing) => physicalDrawing.id === drawingBreakdown.drawingId
              );
            }
            drawing = allActiveDrawings.find((drawing) => drawing.id === drawingBreakdown.drawingId);

            // set No Drawingname if the drawing was deleted
            drawingBreakdown.name = physicalDrawing
              ? physicalDrawing.name
              : drawing
                ? drawing.name
                : this.translocoService.translate('estimateTakeoff.grid.noDrawing');
          });
          this.updatedBreakdownPayload = clonedData;
          breakdown = { ...this.updatedBreakdownPayload };
          return new DataSource({
            store: new ArrayStore({
              data: this.sortBreakdownsByName(breakdown.drawingBreakdowns).map(
                (drawingBreakdownItem) => new NewSystemBreakdownViewModel(drawingBreakdownItem)
              ),
              key: this.keyFieldName,
              onUpdating: (key, update) => this.dataSourceUpdating(key, update),
            }),
          });
        }
      )
    );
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
