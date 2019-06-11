import { Component, OnInit, Output, EventEmitter, OnDestroy } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { map, takeWhile } from "rxjs/operators";
import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { CloseoutFacade, BreakdownPayloadModel, NewSystemBreakdownViewModel, Breakdown, UpdatablePropertyNamesBreakdown } from '@hcworkspace/persist';
@Component({
  selector: 'mep-breaksystem',
  templateUrl: './breaksystem.component.html',
  styleUrls: ['./breaksystem.component.scss']
})
export class BreaksystemComponent implements OnInit, OnDestroy {
  @Output() systemBreakdownsChanged: EventEmitter<Breakdown[]> = new EventEmitter();
  alive=true;
  public dataSource$: Observable<DataSource>;
  private readonly keyFieldName = 'id';
  updatedBreakdownPayload: BreakdownPayloadModel;
  currentFilter = { key: 'auto', name: 'Immediately' };

  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    this.dataSource$ = this.closeoutFacade.breakdown$.pipe(
      map(data => new DataSource({
        store: new ArrayStore({
          data: data.systemBreakdowns.map(systemBreakdownItem => new NewSystemBreakdownViewModel(systemBreakdownItem)),
          key: this.keyFieldName,
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );
 
    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data=>{
      this.updatedBreakdownPayload = _.cloneDeep(data);
    });
  }
  
  dataSourceUpdating(key: string, update: Partial<Pick<Breakdown, UpdatablePropertyNamesBreakdown>>) {
    const breakdownListIndex = this.updatedBreakdownPayload.systemBreakdowns.findIndex(x => x.id === key);
    this.updatedBreakdownPayload.systemBreakdowns[breakdownListIndex].factor = update.factor;
    this.systemBreakdownsChanged.emit(this.updatedBreakdownPayload.systemBreakdowns);
  }

  onEditorPreparing(e) {
    if(e.dataField === "factor" && e.parentType === "dataRow"){     
      e.editorOptions.onFocusIn = function(args){            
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
