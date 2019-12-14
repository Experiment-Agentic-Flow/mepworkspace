import { Component, Output, EventEmitter, Input, ViewChild, SimpleChanges, OnDestroy } from '@angular/core';
import { LicenseFacade, CloseoutFacade, EquipmentViewModel } from '@hcworkspace/persist';
import { EquipmentPayloadModel, RateType } from '@hcworkspace/persist';
import { Observable, BehaviorSubject, timer, of, ReplaySubject } from 'rxjs';
import { take, switchMap, mapTo, filter, throttleTime, tap } from "rxjs/operators";
import { DxDataGridComponent } from 'devextreme-angular';
import * as _ from 'lodash';
import { Guid } from 'guid-typescript';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-equipmenttab',
  templateUrl: './equipmenttab.component.html',
  styleUrls: ['./equipmenttab.component.scss'],
  providers: [GridRowManagerService]
})
export class EquipmenttabComponent implements OnDestroy {
  ngOnDestroy(): void {
    console.log("component destroyed");
  }
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;
  @Input() currencySymbol$: Observable<string>;
  @Input() payloadModel: EquipmentPayloadModel;
  @Output() save: EventEmitter<EquipmentPayloadModel> = new EventEmitter();

  currentFilter = { key: 'auto', name: 'Immediately' };
  equipment$ = this.closeoutFacade.equipment$;
  rateTypesData: string[] = [...Object.values(RateType)];

  constructor(private licenseFacade: LicenseFacade, private closeoutFacade: CloseoutFacade,
    private gridService: GridRowManagerService<EquipmentViewModel>) {

    // Multiple users editing the same list of items will keep overwiting each others changes as we only 
    // publish our local version of state without updating from the server.
    // Need a strategy to handle multi user edits, hash on record etc.
    this.gridService.rowUpdated$.subscribe((updatedItem) => {
      this.save.emit(this.generatePayload(updatedItem));
    });
    this.gridService.rowDeleted$.subscribe((deletedItem) => {
      deletedItem.delete = true;
      this.save.emit(this.generatePayload(deletedItem));
    });
  }

  private generatePayload(item: EquipmentViewModel) {
    const payload: EquipmentPayloadModel = _.cloneDeep(this.payloadModel);
    const targetIndex = payload.equipmentList.findIndex(x => x.id == item.id);
    if (targetIndex >= 0) {
      payload.equipmentList[targetIndex] = item;
    }
    else {
      payload.equipmentList.push(item);
    }

    return payload;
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

    const config = new NewRowConfig<EquipmentViewModel>();
    config.newRowPosition = 'top';
    config.newRowItemTemplate = {
      equipment: null,
      quantity: 0,
      rentalLength: 0,
      rateType: RateType.Hourly,
      rentalRate: 0,
      initialTotal: 0,
      tax: 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
      overhead: 0,
      markup: 0,
      adjustedTotal: 0,
      delete: false
    }

    this.gridService.initialize(this.dataGrid, config, this.payloadModel.equipmentList);
  }

  ngOnChanges(changes: SimpleChanges) {

    if (!changes.payloadModel || changes.payloadModel.firstChange) return;
    // We will end up with the inconsistent totals here if a second user is also making updates.
    changes.payloadModel.currentValue['equipmentList'].forEach(latest => {
      this.gridService.applyHotUpdate(latest.id, (current) => {
        if (!current) return; // item has been deleted locally, nothing to update.

        current.adjustedTotal = latest.adjustedTotal;
        current.initialTotal = latest.initialTotal;
        return current;
      });
    })
  }

  addEquipment() {
    this.gridService.addRow();
  }

  deleteEquipmentItem = (e) => {
    this.gridService.deleteRow(e.row.key.id);
  }

  validateDescription = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  }

  onKeyPress = (e) => {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }
}