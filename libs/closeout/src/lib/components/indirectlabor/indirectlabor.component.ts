import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Component, OnInit, Input, EventEmitter, Output, OnDestroy } from '@angular/core';
import { LaborPayloadModel, IndirectLaborCrewItemModel, CloseoutFacade, NewIndirectLaborCrewItemModel, UpdatablePropertyNamesLabor, LaborRateType, CloseoutService } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-indirectlabor',
  templateUrl: './indirectlabor.component.html',
  styleUrls: ['./indirectlabor.component.scss']
})
export class IndirectlaborComponent implements OnInit, OnDestroy {
  @Input() currencyCode: string;
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();
 
  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  updatedLaborPayload: LaborPayloadModel;
  laborAsync =  this.closeoutFacade.labor$
  rateTypesData: any;
  newIndirectLaborCrewItemModel: IndirectLaborCrewItemModel = {
        id: null,
        description:  '[Add Indirect Labor]',
        hours: 0,
        cost:  0,
        burden:  0,
        fringe:  0,
        hourlyCost: 0,
        total:  0,
        delete:false
  };
  public dataSource$: Observable<DataSource>;
  private readonly keyFieldName = 'id';
  alive = true;
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    this.closeoutFacade.LaborLandingShow(false);
    this.closeoutFacade.DirectLaborTotalsShow(false);
    this.dataSource$ = this.closeoutFacade.labor$.pipe(
      map(data => new DataSource({
        store: new ArrayStore({
          data: data.indirectLaborCrewItemList.map(indirectLaborCrewItem => new NewIndirectLaborCrewItemModel(indirectLaborCrewItem)),
          key: this.keyFieldName,
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );

    this.closeoutFacade.labor$.pipe( takeWhile(() => this.alive ) ).subscribe(x=>{
      this.updatedLaborPayload = x;
    });
  }

  deleteRow(data) {
    this.dataSourceDeleting(data.row.rowIndex);
  }
  

  dataSourceDeleting(index: number) {
    this.updatedLaborPayload.indirectLaborCrewItemList[index].delete = true;
    this.updatedLaborPayload.rateType =  LaborRateType.Crew;
    this.saveLabor.emit(this.updatedLaborPayload);
  }
  dataSourceUpdating(key: string, update: Partial<Pick<IndirectLaborCrewItemModel, UpdatablePropertyNamesLabor>>) {
    const indirectLaborListIndex = this.updatedLaborPayload.indirectLaborCrewItemList.findIndex(x => x.id === key);

    switch (Object.keys(update)[0]) {
      case 'description':
        {
          this.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborListIndex].description = update.description;
          break;
        }
      case 'hours':
        {
          this.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborListIndex].hours = update.hours;
          break;
        }
      case 'cost':
        {
          this.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborListIndex].cost = update.cost;
          break;
        }
      case 'burden':
        {
          this.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborListIndex].burden = update.burden;
          break;
        }
      case 'fringe':
        {
          this.updatedLaborPayload.indirectLaborCrewItemList[indirectLaborListIndex].fringe = update.fringe;
          break;
        }
       
    }
    this.updatedLaborPayload.rateType =  LaborRateType.Blended;
    this.saveLabor.emit(this.updatedLaborPayload);
  }

  addLabor() {
    this.updatedLaborPayload.rateType =  LaborRateType.Blended;
    this.updatedLaborPayload.indirectLaborCrewItemList.push(this.newIndirectLaborCrewItemModel);
    this.saveLabor.emit(this.updatedLaborPayload);
  }
 

  onCellPrepared(e) {
    if (e.rowType === 'data' && (e.column.dataField === 'cost'  || e.column.dataField === 'hourlyCost'
    || e.column.dataField === 'total')) {
      e.cellElement.bgColor = '#f7f8fa';
    }
  }
 

  onEditorPreparing(e) {
    if(e.parentType === "dataRow"){
             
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