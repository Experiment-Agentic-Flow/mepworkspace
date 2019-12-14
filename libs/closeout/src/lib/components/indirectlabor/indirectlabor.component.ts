import { Component, Input, EventEmitter, Output, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { LaborPayloadModel, IndirectLaborCrewItemModel, CloseoutFacade, LicenseFacade } from '@hcworkspace/persist';
import { Observable, timer } from 'rxjs';
import { take } from 'rxjs/operators';
import { DxDataGridComponent } from 'devextreme-angular';
import * as _ from 'lodash';
import { Guid } from 'guid-typescript';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-indirectlabor',
  templateUrl: './indirectlabor.component.html',
  styleUrls: ['./indirectlabor.component.scss'],
  providers: [GridRowManagerService]
})
export class IndirectlaborComponent implements OnChanges {
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;
  @Input() currencySymbol$: Observable<string>;
  @Input() payloadModel: LaborPayloadModel;
  @Output() save: EventEmitter<LaborPayloadModel> = new EventEmitter();

  currentFilter = { key: 'auto', name: 'Immediately' };

  constructor(private licenseFacade: LicenseFacade, private closeoutFacade: CloseoutFacade, private gridService: GridRowManagerService<IndirectLaborCrewItemModel>) {
    this.closeoutFacade.LaborLandingShow(false);
    this.closeoutFacade.DirectLaborTotalsShow(false);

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

  private generatePayload(item: IndirectLaborCrewItemModel) {
    const payload: LaborPayloadModel = _.cloneDeep(this.payloadModel);
    const targetIndex = payload.indirectLaborCrewItemList.findIndex(x => x.id == item.id);

    if (targetIndex >= 0) {
      payload.indirectLaborCrewItemList[targetIndex] = item;
    }
    else {
      payload.indirectLaborCrewItemList.push(item);
    }
    return payload;
  }

  ngOnChanges(changes: SimpleChanges) {

    if (!changes.payloadModel || changes.payloadModel.firstChange) return;

    // We will end up with the inconsistent totals here if a second user is also making updates.
    changes.payloadModel.currentValue['indirectLaborCrewItemList'].forEach((latest: IndirectLaborCrewItemModel) => {

      this.gridService.applyHotUpdate(latest.id, (current) => {
        if (!current) return; // item has been deleted locally, nothing to update.

        current.total = latest.total;
        return current;
      });
    });

  }

  ngAfterViewInit() {
    this.licenseFacade.isUkLicenseFlag$.pipe(
      take(1)
    )
      .subscribe(flag => {
        if (flag) {
          this.dataGrid.instance.columnOption("burden", "visible", false);
          this.dataGrid.instance.columnOption("fringe", "visible", false);
          this.dataGrid.instance.columnOption("hourlyCost", "visible", false);
        }
      });

      const config = new NewRowConfig<IndirectLaborCrewItemModel>();
      config.newRowPosition = 'top';
      config.newRowItemTemplate = {
        description: null,
        hours: 0,
        cost: 0,
        burden: 0,
        fringe: 0,
        hourlyCost: 0,
        total: 0,
        delete: false
      };

    this.gridService.initialize(this.dataGrid, config, this.payloadModel.indirectLaborCrewItemList);
  }

  onKeyPress(e) {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }

  addLabor() {
    this.gridService.addRow();
  }

  deleteIndirectLabor = (e) => {
    this.gridService.deleteRow(e.row.key.id);
  }

  validateDescription = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  }
}
