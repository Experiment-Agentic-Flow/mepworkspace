import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CloseoutFacade, IndirectLaborCrewItemModel, LaborPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-indirectlabor',
  templateUrl: './indirectlabor.component.html',
  styleUrls: ['./indirectlabor.component.scss'],
  providers: [GridRowManagerService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class IndirectlaborComponent implements AfterViewInit {
  @ViewChild('indirectLaborGrid') dataGrid: DxDataGridComponent;
  @Output() save: EventEmitter<LaborPayloadModel> = new EventEmitter();
  @Input() currencySymbol$: Observable<string>;

  readonly costAllocationFilter = { filterByCostCategory: 'IndirectLabor' };

  _payloadModel: LaborPayloadModel;
  @Input() set payloadModel(updatedPayload) {
    if (!this._payloadModel) {
      this._payloadModel = updatedPayload;
    } else {
      // We will end up with the inconsistent totals here if a second user is also making updates.
      // Need a strategy to handle concurrent updates.
      updatedPayload.indirectLaborCrewItemList.forEach((latest) => {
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

  constructor(
    private closeoutFacade: CloseoutFacade,
    private featureFlagApi: FeatureFlagsApi,
    private gridService: GridRowManagerService<IndirectLaborCrewItemModel>,
    private translocoService: TranslocoService
  ) {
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
  }

  private generatePayload(item: IndirectLaborCrewItemModel) {
    const targetIndex = this._payloadModel.indirectLaborCrewItemList.findIndex((x) => x.id == item.id);
    const newPayloadModel = { ...this._payloadModel };
    const newIndirectLaborCrewItemList = [...newPayloadModel.indirectLaborCrewItemList];
    if (targetIndex === -1) {
      newIndirectLaborCrewItemList.push(item);
    } else {
      newIndirectLaborCrewItemList[targetIndex] = item;
    }
    newPayloadModel.indirectLaborCrewItemList = newIndirectLaborCrewItemList;
    this._payloadModel = newPayloadModel;
    return this._payloadModel;
  }

  ngAfterViewInit() {
    this.featureFlagApi.isUkLicenseFlag$.pipe(take(1)).subscribe((isUKLicense) => {
      if (isUKLicense) {
        this.dataGrid.instance.columnOption('burden', 'visible', false);
        this.dataGrid.instance.columnOption('fringe', 'visible', false);
        this.dataGrid.instance.columnOption('hourlyCost', 'visible', false);
      }
    });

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
      delete: false,
    };

    const noDataText = this.translocoService.translate('closeout.grid.noData');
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
  };

  validateNotEmpty = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  };
}
