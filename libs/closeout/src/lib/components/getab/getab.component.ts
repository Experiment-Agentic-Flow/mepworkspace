import { Component, Output, EventEmitter, LOCALE_ID, Inject, Input, ViewChild, SimpleChanges, ɵConsole } from '@angular/core';
import { GeneralExpensePayloadModel, CloseoutFacade, LicenseFacade, GeneralExpenseViewModel } from '@hcworkspace/persist';
import { Observable, timer } from 'rxjs';
import { take, filter, map, takeWhile, switchMapTo, delay } from 'rxjs/operators';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import * as _ from 'lodash';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-getab',
  templateUrl: './getab.component.html',
  styleUrls: ['./getab.component.scss'],
})
export class GetabComponent {
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;
  @Input() currencySymbol$: Observable<string>;
  @Input() payloadModel: GeneralExpensePayloadModel;
  @Output() save: EventEmitter<GeneralExpensePayloadModel> = new EventEmitter();

  currentFilter = { key: 'auto', name: 'Immediately' };
  equipment$ = this.closeoutFacade.equipment$;
  generalExpense$ = this.closeoutFacade.generalExpense$;

  _localItems: GeneralExpenseViewModel[] = [];
  public get localItems() { return this._localItems; }

  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string, private licenseFacade: LicenseFacade) { }

  emitPayload() {
    const payload: GeneralExpensePayloadModel = _.cloneDeep(_.omit(this.payloadModel, ['generalExpenseList']));
    payload.generalExpenseList = _.cloneDeep(this._localItems);
    this.save.emit(payload);
  }

  ngAfterViewInit() {
    this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1))
      .subscribe(isUkFlag => {
        if (isUkFlag) {
          this.dataGrid.instance.columnOption("tax", "visible", false);
          this.dataGrid.instance.columnOption("overhead", "visible", false);
        }
      });
  }

  ngOnChanges(changes: SimpleChanges) {

    if (!changes.payloadModel) return;

    if (changes.payloadModel.firstChange) {
      this._localItems = _.cloneDeep(this.payloadModel.generalExpenseList);
    }
    /**
     * This has the potential to lose data when working in a multi-user environment, we need to have a strategy in place to handle. 
     * Currently 2 users editing the same list of items will keep overwiting each others changes as we only ever publish our local state.
     * Additionally we could end up with the inconsistent totals, an item is edited by 1 user would be applied to the second users totals 
     * even though they have not made a change to that particular item.
     * */
    else if (this.payloadModel.generalExpenseList.length === this._localItems.length &&
      this.payloadModel.generalExpenseList.every(latest => this._localItems.map(existing => existing.id).indexOf(latest.id) >= 0)) {

      this.payloadModel.generalExpenseList.forEach(latest => {
        this._localItems.find(x => x.id == latest.id).adjustedTotal = latest.adjustedTotal;
        this._localItems.find(x => x.id == latest.id).initialTotal = latest.initialTotal;
      });
    }
  }

  onInitNewRow = (e) => {
    e.data.id = Guid.create().toString(),
    e.data.generalExpense = null,
    e.data.quantity = 0,
    e.data.cost = 0,
    e.data.initialTotal = 0,
    e.data.tax = 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
    e.data.overhead = 0,
    e.data.markup = 0,
    e.data.adjustedTotal =  0,
    e.data.delete = false,
    e.data.isInserted = true
  }

  onKeyPress(e) {
    
    if (e.event.keyCode === 46 /* period/decimal sign */) { //allows for integer only value
      e.event.preventDefault();
    }
  }

  onEditorPreparing(e) {
    if (e.parentType === "dataRow") {
      e.editorOptions.onFocusIn = (args) => {
        args.element.querySelector('.dx-texteditor-input').select();
      }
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
    console.log("row insert");
    this._localItems[this._localItems.length - 1] = e.data;
    this.emitPayload();
  }

  onRowValidating = (e) => {
    console.log("row validating");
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
