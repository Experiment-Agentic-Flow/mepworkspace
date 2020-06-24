import { Component, OnInit, Input, Output, EventEmitter, OnDestroy, ViewChild } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { LicenseFacade } from '@hcworkspace/persist';
import { takeWhile, map, take } from 'rxjs/operators';
import * as _ from 'lodash';
import { Observable } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DxDataGridComponent } from 'devextreme-angular';
import { LaborPayloadModel, NewLaborBlendedModel } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-blendedrate',
  templateUrl: './blendedrate.component.html',
  styleUrls: ['./blendedrate.component.scss']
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

  disabledOpacity = {'opacity': '0.5'};
  enabledOpacity = {'opacity': '1.0'};
  currentOpacity = {'opacity': '1.0'};
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;
  isUkLicense: boolean;
  isChLicense: boolean;


  constructor(private closeoutFacade: CloseoutFacade, private licenseFacade: LicenseFacade) { }

  ngOnInit() {
    this.closeoutFacade.labor$.pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.laborModel = _.cloneDeep(data);
    });

    this.dataSource$ = this.closeoutFacade.labor$.pipe(
      map(data => new DataSource({
        store: new ArrayStore({
          data: [new NewLaborBlendedModel(data.blended, data.crewCostPerHour)],
          key: '',
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );

    this.licenseFacade.featureFlagData$.pipe(take(1)).subscribe(featureFlagData => {
        this.isUkLicense = featureFlagData.TruEst_UKLicense;
        this.isChLicense = featureFlagData.TruEst_SwissLicense;
    });
  }

  dataSourceUpdating(key: any, update: any): any {
    let toUpdate: string = Object.keys(update)[0];
    this.laborModel.blended[toUpdate] = update[toUpdate];

    this.saveLabor.emit(this.laborModel);
  }

  onEditorPreparing(e) {
    //if (e.dataField === "globalFactor" && e.parentType === "dataRow") {
      e.editorOptions.onFocusIn = function (args) {
        args.element.querySelector('.dx-texteditor-input').select();
      }
    //}
  }

  ensureValidCost = (newData, newValue) => {
    newData.cost = this.getValidValue(newValue);
  }

  ensureValidBurden = (newData, newValue) => {
    newData.burden = this.getValidValue(newValue);
  }

  ensureValidFringe = (newData, newValue) => {
    newData.fringe = this.getValidValue(newValue);
  }

  multiplyOneHundred(num){
    return (num * 100.00).toFixed(3).toString();
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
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

  ngAfterViewInit() {
    if(this.isUkLicense) {
      this.dataGrid.instance.columnOption("burden", "visible", false);
      this.dataGrid.instance.columnOption("fringe", "visible", false);
      this.dataGrid.instance.columnOption("total", "visible", false);
      this.dataGrid.instance.columnOption("cost", "alignment", 'left');
    } else if(this.isChLicense) {
        this.dataGrid.instance.columnOption("fringe", "visible", false);
    }
  }
}
