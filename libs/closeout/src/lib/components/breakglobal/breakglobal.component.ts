import { Component, OnInit, Output, EventEmitter, OnDestroy, Input } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { map, takeWhile } from "rxjs/operators";
import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { GlobalFactors, CloseoutFacade, NewGlobalFactorsViewModel, UpdatablePropertyNamesGlobalFactors, BreakdownPayloadModel } from '@hcworkspace/persist';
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

  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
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

  onKeyPress(e) {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }

  
  ngOnDestroy() {
    this.alive = false;
  }
}
