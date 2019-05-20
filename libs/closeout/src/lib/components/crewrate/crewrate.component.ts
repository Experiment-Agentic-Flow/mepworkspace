import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CloseoutFacade, LaborPayloadModel, NewLaborCrewItemModel, LaborRateType, CloseoutService } from '@hcworkspace/persist';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { takeWhile } from 'rxjs/operators';
import * as _ from 'lodash';

@Component({
  selector: 'mep-crewrate',
  templateUrl: './crewrate.component.html',
  styleUrls: ['./crewrate.component.scss']
})
export class CrewrateComponent implements OnInit, OnDestroy {
  @Input() currencyCode: string; 
  @Output() saveLabor: EventEmitter<LaborPayloadModel> = new EventEmitter();
  updatedLaborPayload: LaborPayloadModel;
  dataSource;
  currentFilter = { key: 'auto', name: 'Immediately' };
  laborAsync = this.closeoutFacade.labor$;
  popupVisible = false;
  gridDisabled: boolean;
  modalTitle: string;
  alive = true;


  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    this.closeoutFacade.LaborLandingShow(false);
    this.closeoutFacade.labor$.pipe( takeWhile(() => this.alive)).subscribe((data) => {
      this.updatedLaborPayload = _.cloneDeep(data);

      if (data.rateType === LaborRateType.Blended) {
        this.modalTitle = 'Switch to line item crew rate?';
        this.gridDisabled = true;
      }
      else {
        this.gridDisabled = false;
      }

      this.dataSource = new DataSource({
        store: new ArrayStore(
          {
            data: data.crewItemList.map(crewItem => new NewLaborCrewItemModel(crewItem)),
            key: 'id',
            onUpdating: (key, update) => this.dataSourceUpdating(key, update) 
          }),
      });

      this.dataSource.load().done(() => { });
    });
  }


  dataSourceUpdating(key: any, update: any): any {
    const equipmentListIndex = this.updatedLaborPayload.crewItemList.findIndex(x => x.id === key);

    switch (Object.keys(update)[0]) {
      case 'description':
        {
          this.updatedLaborPayload.crewItemList[equipmentListIndex].description = update.equipment;
          break;
        }
      case 'quantity':
        {
          this.updatedLaborPayload.crewItemList[equipmentListIndex].quantity = update.quantity;
          break;
        }
      case 'cost':
        {
          this.updatedLaborPayload.crewItemList[equipmentListIndex].cost = update.cost;
          break;
        }
      case 'burden':
        {
          this.updatedLaborPayload.crewItemList[equipmentListIndex].burden = update.burden;
          break;
        }
      case 'fringe':
        {
          this.updatedLaborPayload.crewItemList[equipmentListIndex].fringe = update.fringe;
          break;
        }
    }
    this.updatedLaborPayload.rateType =  LaborRateType.Crew;
    this.saveLabor.emit(this.updatedLaborPayload);
  }

  onCellPrepared(e)
  {
    if (e.rowType === 'data' && (e.column.dataField === 'total')) {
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

  activate() {
    if (this.updatedLaborPayload.rateType === LaborRateType.Blended) {
      this.popupVisible = true;
    }
  }

  cancelRateSwitch(e) {
    this.popupVisible = false;
  }

  switchLaborRate(e) {
    this.popupVisible = false;
    this.updatedLaborPayload.rateType = LaborRateType.Crew;
    this.saveLabor.emit(this.updatedLaborPayload);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
