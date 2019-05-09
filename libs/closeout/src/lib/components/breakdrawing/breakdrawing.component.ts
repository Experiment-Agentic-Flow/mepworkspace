import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { map, takeWhile } from "rxjs/operators";
import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { CloseoutFacade, BreakdownPayloadModel, NewSystemBreakdownViewModel, Breakdown, UpdatablePropertyNamesBreakdown } from '@hcworkspace/persist';
@Component({
  selector: 'mep-breakdrawing',
  templateUrl: './breakdrawing.component.html',
  styleUrls: ['./breakdrawing.component.scss']
})
export class BreakdrawingComponent implements OnInit {
  @Output() drawingBreakdownsChanged: EventEmitter<Breakdown[]> = new EventEmitter();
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
          data: data.drawingBreakdowns.map(drawingBreakdownItem => new NewSystemBreakdownViewModel(drawingBreakdownItem)),
          key: this.keyFieldName,
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );
 
    this.closeoutFacade.breakdown$.pipe(takeWhile(() => this.alive)).subscribe(data=>{
      this.updatedBreakdownPayload = _.cloneDeep(data);;
    });
  }
  
  dataSourceUpdating(key: string, update: Partial<Pick<Breakdown, UpdatablePropertyNamesBreakdown>>) {
    const breakdownListIndex = this.updatedBreakdownPayload.systemBreakdowns.findIndex(x => x.id === key);
    this.updatedBreakdownPayload.systemBreakdowns[breakdownListIndex].factor = update.factor;
    this.drawingBreakdownsChanged.emit(this.updatedBreakdownPayload.systemBreakdowns);
  }

  onEditorPreparing(e) {
    if(e.dataField !== "factor" && e.parentType === "dataRow"){
             
      e.editorOptions.onFocusIn = function(args){            
        args.element.querySelector('.dx-texteditor-input').select();
      }          
   }
  }
}
