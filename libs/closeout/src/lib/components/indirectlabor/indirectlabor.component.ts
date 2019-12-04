import { Component, Input, EventEmitter, Output, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { LaborPayloadModel, IndirectLaborCrewItemModel, CloseoutFacade, LicenseFacade } from '@hcworkspace/persist';
import { Observable, timer } from 'rxjs';
import { take, filter, delay, takeWhile, map, tap, skipWhile, switchMapTo } from 'rxjs/operators';
import { DxDataGridComponent } from 'devextreme-angular';
import * as _ from 'lodash';

@Component({
  selector: 'mep-indirectlabor',
  templateUrl: './indirectlabor.component.html',
  styleUrls: ['./indirectlabor.component.scss']
})
export class IndirectlaborComponent implements OnChanges {
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;
  @Input() currencySymbol$: Observable<string>;
  @Input() payloadModel: LaborPayloadModel;
  @Output() save: EventEmitter<LaborPayloadModel> = new EventEmitter();

  currentFilter = { key: 'auto', name: 'Immediately' };
  _localItems: IndirectLaborCrewItemModel[] = [];
  public get localItems() { return this._localItems; }

  constructor(private licenseFacade: LicenseFacade, private closeoutFacade: CloseoutFacade) {
    this.closeoutFacade.LaborLandingShow(false);
    this.closeoutFacade.DirectLaborTotalsShow(false);
  }

  emitPayload() {
    const payload: LaborPayloadModel = _.cloneDeep(_.omit(this.payloadModel, ['indirectLaborCrewItemList']));
    payload.indirectLaborCrewItemList = _.cloneDeep(this._localItems);
    this.save.emit(payload);
  }

  ngOnChanges(changes: SimpleChanges) {
    
    if (!changes.payloadModel) return;

    this._localItems = _.cloneDeep(this.payloadModel.indirectLaborCrewItemList);

    if (changes.payloadModel.firstChange) {
      this._localItems = _.cloneDeep(this.payloadModel.indirectLaborCrewItemList);
    }
    else if (this.payloadModel.indirectLaborCrewItemList.length === this._localItems.length &&
      this.payloadModel.indirectLaborCrewItemList.every(latest => this._localItems.map(existing => existing.id).indexOf(latest.id) >= 0)) {
      
        this.payloadModel.indirectLaborCrewItemList.forEach(latest => {
          this._localItems.find(x => x.id == latest.id).total = latest.total;
        });
    }
  }

  ngAfterViewInit() {
    this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1))
      .subscribe(flag => {
        if (flag) {
          this.dataGrid.instance.columnOption("burden", "visible", false);
          this.dataGrid.instance.columnOption("fringe", "visible", false);
          this.dataGrid.instance.columnOption("hourlyCost", "visible", false);
        }
    });
  }

  onInitNewRow(e) {
    e.data.id = e.data['__KEY__'];
    e.data.hours= 0,
    e.data.cost=  0,
    e.data.burden=  0,
    e.data.fringe=  0,
    e.data.hourlyCost= 0,
    e.data.total=  0,
    e.data.delete=false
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

  onRowUpdating = (e) => {
    if (e.oldData && e.newData) {
      const update = { ...e.oldData };

      for (const property in e.newData) {
        update[property] = e.newData[property]
      }

      const updateIndex = this._localItems.findIndex(x => x.id === update.id);
      this._localItems[updateIndex] = update;

      this.emitPayload();
    }
  }

  onRowInserted = (e) => {
    this._localItems[this._localItems.length - 1] = e.data;
    this.emitPayload();
  }

  onRowValidating = (e) => {
    if (!e.isValid) {
      this.dataGrid.instance.editCell(e.key.rowIndex, e.brokenRules.find(x => !x.isValid).columnIndex);
    }
  }

  addNewRow() {
    this.dataGrid.instance.addRow()
  }

  deleteRow = (e) => {
    if (e.row.inserted) {
      this.dataGrid.instance.cancelEditData();
    }
    else {
      const targetIndex = this._localItems.findIndex(item => item.id === e.row.key.id);
      this._localItems[targetIndex].delete = true;

      this.emitPayload();
      this._localItems.splice(targetIndex, 1);
    }
  }
}
