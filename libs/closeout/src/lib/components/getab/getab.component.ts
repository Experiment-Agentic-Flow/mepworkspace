import { Component, Output, EventEmitter, LOCALE_ID, Inject, Input, ViewChild, SimpleChanges } from '@angular/core';
import { GeneralExpensePayloadModel, CloseoutFacade, LicenseFacade, GeneralExpenseViewModel } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import * as _ from 'lodash';
import { Guid } from 'guid-typescript';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-getab',
  templateUrl: './getab.component.html',
  styleUrls: ['./getab.component.scss'],
  providers: [GridRowManagerService]
})
export class GetabComponent {

  @ViewChild('generalExpenseGrid', { static: true }) dataGrid: DxDataGridComponent;
  @Input() currencySymbol$: Observable<string>;
  @Input() payloadModel: GeneralExpensePayloadModel;
  @Output() save: EventEmitter<GeneralExpensePayloadModel> = new EventEmitter();

  currentFilter = { key: 'auto', name: 'Immediately' };
  equipment$ = this.closeoutFacade.equipment$;
  generalExpense$ = this.closeoutFacade.generalExpense$;

  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string, private licenseFacade: LicenseFacade,
    private gridService: GridRowManagerService<GeneralExpenseViewModel>) {

    // Multiple users editing the same list of items will keep overwiting each others changes as we only 
    // publish our local version of state without updating from the server.
    this.gridService.rowUpdated$.subscribe((updatedItem) => {
      this.save.emit(this.generatePayload(updatedItem));
    });
    this.gridService.rowDeleted$.subscribe((deletedItem) => {
      deletedItem.delete = true;
      this.save.emit(this.generatePayload(deletedItem));
    });
  }

  private generatePayload(item: GeneralExpenseViewModel) {
    const targetIndex = this.payloadModel.generalExpenseList.findIndex(x => x.id == item.id);

    if (targetIndex === -1 && !item.delete) {
      this.payloadModel.generalExpenseList.push(item);
    }
    else if(targetIndex >=0) {
      this.payloadModel.generalExpenseList[targetIndex] = item;
    }
    
    return this.payloadModel;
  }

  ngAfterViewInit() {
    console.log("after view init");
    this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1))
      .subscribe(isUkFlag => {
        if (isUkFlag) {
          this.dataGrid.instance.columnOption("tax", "visible", false);
          this.dataGrid.instance.columnOption("overhead", "visible", false);
        }
      });

    const config = new NewRowConfig<GeneralExpenseViewModel>();
    config.newRowPosition = 'top';
    config.newRowData = {
      generalExpense: null,
      quantity: 0,
      cost: 0,
      initialTotal: 0,
      tax: 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
      overhead: 0,
      markup: 0,
      adjustedTotal: 0,
      delete: false
    };
    this.gridService.initialize(this.dataGrid, config, this.payloadModel.generalExpenseList);
  }

  ngOnChanges(changes: SimpleChanges) {

    if (!changes.payloadModel || changes.payloadModel.firstChange) return;

    // We will end up with the inconsistent totals here if a second user is also making updates.
    changes.payloadModel.currentValue['generalExpenseList'].forEach(latest => {

      this.gridService.applyHotUpdate(latest.id, (current) => {
        if (!current) return; // item has been deleted locally, nothing to update.

        current.adjustedTotal = latest.adjustedTotal;
        current.initialTotal = latest.initialTotal;
        return current;
      });
    });
  }

  onKeyPress(e) {

    if (e.event.keyCode === 46 /* period/decimal sign */) { //allows for integer only value
      e.event.preventDefault();
    }
  }

  addExepnse() {
    this.gridService.addRow();
  }

  deleteGeneralExpense = (e) => {
    this.gridService.deleteRow(e.row.key.id);
  }

  validateNotEmpty = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  }
}
