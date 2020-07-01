import { Component, Input, EventEmitter, Output, ViewChild } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { DxDataGridComponent } from 'devextreme-angular';
import * as _ from 'lodash';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';
import { LaborPayloadModel, IndirectLaborCrewItemModel } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-indirectlabor',
  templateUrl: './indirectlabor.component.html',
  styleUrls: ['./indirectlabor.component.scss'],
  providers: [GridRowManagerService]
})
export class IndirectlaborComponent {

  @ViewChild('indirectLaborGrid', { static: false }) dataGrid: DxDataGridComponent;
  @Output() save: EventEmitter<LaborPayloadModel> = new EventEmitter();
  @Input() currencySymbol$: Observable<string>;

  _payloadModel: LaborPayloadModel;
  @Input() set payloadModel(updatedPayload) {
    if (!this._payloadModel){
      this._payloadModel = updatedPayload;
    }
    else {
      // We will end up with the inconsistent totals here if a second user is also making updates.
      // Need a strategy to handle concurrent updates.
      updatedPayload.indirectLaborCrewItemList.forEach(latest => {
        this.gridService.applyHotUpdate(latest.id, (current) => {
          current.hourlyCost = latest.hourlyCost;
          current.total = latest.total;
          return current;
        });
      });
    }
  }

  currentFilter = { key: 'auto', name: 'Immediately' };
  updatedLaborPayload: LaborPayloadModel;
  rateTypesData: any;

  isUKLicense: boolean;
  isCHLicense: boolean;

  constructor(private closeoutFacade: CloseoutFacade, private licenseFacade: LicenseFacade, private gridService: GridRowManagerService<IndirectLaborCrewItemModel>, private translocoService: TranslocoService) {
    this.closeoutFacade.LaborLandingShow(false);
    this.closeoutFacade.DirectLaborTotalsShow(false);

    // Multiple users editing the same list of items will keep overwiting each others changes as we only
    // publish our local version of state without updating from the server.
    this.gridService.rowAdded$.subscribe((addedItem) => {
      this.save.emit(this.generatePayload(addedItem));
    });
    this.gridService.rowUpdated$.subscribe((updatedItem) => {
      this.save.emit(this.generatePayload(updatedItem));
    });
    this.gridService.rowDeleted$.subscribe((deletedItem) => {
      deletedItem.delete = true;
      this.save.emit(this.generatePayload(deletedItem));
    });

    this.licenseFacade.featureFlagData$.pipe(take(1)).subscribe(featureFlagData => {
      this.isUKLicense = featureFlagData.TruEst_UKLicense;
      this.isCHLicense = featureFlagData.TruEst_SwissLicense;
    });
  }

  private generatePayload(item: IndirectLaborCrewItemModel) {
    const targetIndex = this._payloadModel.indirectLaborCrewItemList.findIndex(x => x.id == item.id);

    if (targetIndex === -1) {
      this._payloadModel.indirectLaborCrewItemList.push(item);
    }
    else  {
      this._payloadModel.indirectLaborCrewItemList[targetIndex] = item;
    }
    return this._payloadModel;
  }

  ngAfterViewInit() {
    if(this.isUKLicense) {
      this.dataGrid.instance.columnOption("burden", "visible", false);
      this.dataGrid.instance.columnOption("fringe", "visible", false);
      this.dataGrid.instance.columnOption("hourlyCost", "visible", false);
    } else if(this.isCHLicense) {
        this.dataGrid.instance.columnOption("fringe", "visible", false);
    }

    const config = new NewRowConfig<IndirectLaborCrewItemModel>();
    config.newRowPosition = 'top';
    config.newRowData = {
      description: null,
      hours: 0,
      cost: 0,
      burden: 0,
      fringe: 0,
      hourlyCost: 0,
      total: 0,
      delete: false
    };

    const noDataText=this.translocoService.translate('closeout.grid.noData');
    this.gridService.initialize(this.dataGrid, config, this._payloadModel.indirectLaborCrewItemList, noDataText);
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

  validateNotEmpty = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  }
}
