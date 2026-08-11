import { Component, Output, EventEmitter, Input, ViewChild, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { DxDataGridComponent } from 'devextreme-angular';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/shared/legacy/utils-common';
import { EquipmentPayloadModel, RateType, EquipmentViewModel } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoService, getBrowserCultureLang } from '@jsverse/transloco';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-equipmenttab',
  templateUrl: './equipmenttab.component.html',
  styleUrls: ['./equipmenttab.component.scss'],
  providers: [GridRowManagerService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EquipmenttabComponent implements OnInit {
  @ViewChild('equipmentGrid') dataGrid: DxDataGridComponent;
  @Output() save: EventEmitter<EquipmentPayloadModel> = new EventEmitter();
  @Input() currencySymbol$: Observable<string>;
  @Input() currency$: Observable<string>;
  readonly costAllocationFilter = { filterByCostCategory: 'Prelims' };

  private _payloadModel: EquipmentPayloadModel;
  @Input() set payloadModel(updatedPayload) {
    if (!this._payloadModel) {
      this._payloadModel = updatedPayload;
    } else {
      // We will end up with the inconsistent totals here if a second user is also making updates.
      // Need a strategy to handle concurrent updates.
      updatedPayload.equipmentList.forEach((latest) => {
        this.gridService.applyHotUpdate(latest.id, (current) => {
          current.adjustedTotal = latest.adjustedTotal;
          current.initialTotal = latest.initialTotal;
          return current;
        });
      });
    }
  }
  currentFilter = { key: 'auto', name: 'Immediately' };
  equipment$ = this.closeoutFacade.equipment$;
  rateTypesData: { key: RateType; value: string }[];

  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test
  rentalEquipmentColumnWidths = {
    en: { initialTotal: 100, tax: 60, overhead: 100, markup: 85, total: 100 },
    de: { initialTotal: 132, tax: 71, overhead: 123, markup: 95, total: 123 },
    fr: { initialTotal: 100, tax: 72, overhead: 100, markup: 102, total: 100 },
  };
  currentColumnWidths;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private gridService: GridRowManagerService<EquipmentViewModel>,
    private translocoService: TranslocoService,
    private featureFlagApi: FeatureFlagsApi
  ) {
    // Multiple users editing the same list of items will keep overwiting each others changes as we only
    // publish our local snapshot of state without updating from the server.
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

    this.setRateTypes();
  }

  private setRateTypes() {
    this.rateTypesData = [
      {
        key: RateType.Hourly,
        value: this.translocoService.translate('closeout.rentalEquipmentTab.rateTypeList.hours'),
      },
      { key: RateType.Daily, value: this.translocoService.translate('closeout.rentalEquipmentTab.rateTypeList.days') },
      {
        key: RateType.Weekly,
        value: this.translocoService.translate('closeout.rentalEquipmentTab.rateTypeList.weeks'),
      },
      {
        key: RateType.Monthly,
        value: this.translocoService.translate('closeout.rentalEquipmentTab.rateTypeList.months'),
      },
    ];
  }

  private generatePayload(item: EquipmentViewModel) {
    const targetIndex = this._payloadModel.equipmentList.findIndex((x) => x.id == item.id);

    if (targetIndex === -1) {
      this._payloadModel.equipmentList.push(item);
    } else {
      this._payloadModel.equipmentList[targetIndex] = item;
    }
    return this._payloadModel;
  }

  ngOnInit() {
    this.currentColumnWidths = this.determineColumnWidths();
  }

  ngAfterViewInit() {
    this.featureFlagApi.isUkLicenseFlag$.pipe(take(1)).subscribe((isUKLicense) => {
      if (isUKLicense) {
        this.dataGrid.instance.columnOption('tax', 'visible', false);
        this.dataGrid.instance.columnOption('overhead', 'visible', false);
      }
    });

    const config = new NewRowConfig<EquipmentViewModel>();
    config.newRowPosition = 'top';
    config.newRowData = {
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
      delete: false,
    };
    const noDataText = this.translocoService.translate('closeout.grid.noData');
    this.gridService.initialize(this.dataGrid, config, this._payloadModel.equipmentList, noDataText);
  }

  addEquipment() {
    this.gridService.addRow();
  }

  deleteEquipmentItem = (e) => {
    this.gridService.deleteRow(e.row.key.id);
  };

  validateNotEmpty = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  };

  onKeyPress = (e) => {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  };

  determineColumnWidths(): object {
    const language = this._getBrowserCultureLang().toLowerCase();
    let dashIndex = language.indexOf('-');

    let baseLang = dashIndex == -1 ? language : language.substr(0, dashIndex);
    let currentLangWidths = this.rentalEquipmentColumnWidths[baseLang]; // grab "base" language without regional specifcs at this point

    if (currentLangWidths == null || currentLangWidths == undefined) {
      currentLangWidths = this.rentalEquipmentColumnWidths.en; // english default
    }
    return currentLangWidths;
  }
}
