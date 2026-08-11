import { Component, OnInit, Input, Output, EventEmitter, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { takeWhile, map, take } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { Observable } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { LaborPayloadModel, NewLaborBlendedModel } from '@hcworkspace/hcui/closeout/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-blendedrate',
  templateUrl: './blendedrate.component.html',
  styleUrls: ['./blendedrate.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BlendedrateComponent implements OnInit, OnDestroy {
  @Input() currencySymbol$: Observable<string>;
  @Input() getValidValue: (newValue: any) => number;
  @Input() currency$: Observable<string>;
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();
  laborModel: LaborPayloadModel;
  percentSymbol = '%';
  popupVisible = false;
  modalTitle: string;
  alive = true;
  dataSource$: Observable<DataSource>;

  disabledOpacity = { opacity: '0.5' };
  enabledOpacity = { opacity: '1.0' };
  currentOpacity = { opacity: '1.0' };
  isUkLicense: boolean;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private featureFlagApi: FeatureFlagsApi
  ) {}

  ngOnInit() {
    this.closeoutFacade.labor$.pipe(takeWhile(() => this.alive)).subscribe((data) => {
      this.laborModel = cloneDeep(data);
    });

    this.dataSource$ = this.closeoutFacade.labor$.pipe(
      map(
        (data) =>
          new DataSource({
            store: new ArrayStore({
              data: [new NewLaborBlendedModel(data.blended, data.crewCostPerHour)],
              key: '',
              onUpdating: (key, update) => this.dataSourceUpdating(key, update),
            }),
          })
      )
    );

    this.featureFlagApi.isUkLicenseFlag$.pipe(take(1)).subscribe((isUKLicense) => {
      this.isUkLicense = isUKLicense;
    });
  }

  dataSourceUpdating(key: any, update: any): any {
    const toUpdate: string = Object.keys(update)[0];
    this.laborModel.blended[toUpdate] = update[toUpdate];

    this.saveLabor.emit(this.laborModel);
  }

  onEditorPreparing(e) {
    e.editorOptions.onFocusIn = function (args) {
      args.element.querySelector('.dx-texteditor-input').select();
    };
  }

  ensureValidCost = (newData, newValue) => {
    newData.cost = this.getValidValue(newValue);
  };

  ensureValidBurden = (newData, newValue) => {
    newData.burden = this.getValidValue(newValue);
  };

  ensureValidFringe = (newData, newValue) => {
    newData.fringe = this.getValidValue(newValue);
  };

  multiplyOneHundred(num) {
    return (num * 100.0).toFixed(3).toString();
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }

  onDataChange(e) {
    this.saveLabor.emit(this.laborModel);
  }

  fetchOpacity() {
    return this.currentOpacity;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
