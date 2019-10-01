import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CloseoutFacade, LaborPayloadModel, LaborRateType, NewLaborBlendedModel } from '@hcworkspace/persist';
import { takeWhile, map } from 'rxjs/operators';
import * as _ from 'lodash';
import { Observable } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-blendedrate',
  templateUrl: './blendedrate.component.html',
  styleUrls: ['./blendedrate.component.scss']
})
export class BlendedrateComponent implements OnInit, OnDestroy {
  @Input() currencyCode: string;
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();
  laborModel: LaborPayloadModel;
  percentSymbol = '%'
  popupVisible = false;
  modalTitle: string;
  alive = true;
  dataSource$: Observable<DataSource>;

  disabledOpacity = {'opacity': '0.5'};
  enabledOpacity = {'opacity': '1.0'};
  currentOpacity = {'opacity': '1.0'};


  constructor(private closeoutFacade: CloseoutFacade) { }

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

  activate() {
    if (this.laborModel.rateType === LaborRateType.Crew) {
      this.popupVisible = true;
    }
  }

  fetchOpacity() {
    return this.currentOpacity;
  }

  cancelRateSwitch(e) {
    this.popupVisible = false;
  }

  switchLaborRate(e) {
    this.popupVisible = false;
    this.laborModel.rateType = LaborRateType.Blended;
    this.saveLabor.emit(this.laborModel);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}