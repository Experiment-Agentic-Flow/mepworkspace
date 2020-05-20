import { Component, Output, EventEmitter, Input, ViewChild, OnInit } from '@angular/core';
import { LicenseFacade, CloseoutFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { take } from "rxjs/operators";
import { DxDataGridComponent } from 'devextreme-angular';
import * as _ from 'lodash';
import { GridRowManagerService, NewRowConfig } from '@hcworkspace/utils-common';
import { EquipmentPayloadModel, RateType, EquipmentViewModel } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, getBrowserCultureLang } from '@ngneat/transloco';

@Component({
  selector: 'mep-equipmenttab',
  templateUrl: './equipmenttab.component.html',
  styleUrls: ['./equipmenttab.component.scss'],
  providers: [GridRowManagerService]
})
export class EquipmenttabComponent implements OnInit {

  @ViewChild('equipmentGrid', { static: false }) dataGrid: DxDataGridComponent;
  @Output() save: EventEmitter<EquipmentPayloadModel> = new EventEmitter();
  @Input() currencySymbol$: Observable<string>;
  
  private _payloadModel: EquipmentPayloadModel;
  @Input() set payloadModel(updatedPayload) {
    if (!this._payloadModel){
      this._payloadModel = updatedPayload;
    }
    else {
      // We will end up with the inconsistent totals here if a second user is also making updates.
      // Need a strategy to handle concurrent updates.
      updatedPayload.equipmentList.forEach(latest => {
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
  rateTypesData: string[] = [...Object.values(RateType)];
  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test
  rentalEquipmentColumnWidths = {
    en: { initialTotal: 100, tax: 60, overhead: 100, markup: 85, total: 100 }, 
    de: { initialTotal: 127, tax: 65, overhead: 118, markup: 90, total: 117 }, 
    fr: { initialTotal: 100, tax: 72, overhead: 100, markup: 102, total: 100 }
  };
  currentColumnWidths;

  constructor(private licenseFacade: LicenseFacade, private closeoutFacade: CloseoutFacade,
    private gridService: GridRowManagerService<EquipmentViewModel>) {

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
  }

  private generatePayload(item: EquipmentViewModel) {
    const targetIndex = this._payloadModel.equipmentList.findIndex(x => x.id == item.id);
    
    if (targetIndex === -1) {
      this._payloadModel.equipmentList.push(item);
    }
    else  {
      this._payloadModel.equipmentList[targetIndex] = item;
    }
    return this._payloadModel;
  }

  ngOnInit() {
    this.currentColumnWidths = this.determineColumnWidths();
    this.currentColumnWidths = this.currentColumnWidths;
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
      delete: false
    }
    
    this.gridService.initialize(this.dataGrid, config, this._payloadModel.equipmentList);
  }

  addEquipment() {
    this.gridService.addRow();
  }

  deleteEquipmentItem = (e) => {
    this.gridService.deleteRow(e.row.key.id);
  }

  validateNotEmpty = (e) => {
    const isValid = !(e.value === null || e.value === undefined || e.value.trim() === '');
    return isValid;
  }

  onKeyPress = (e) => {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }

  getLanguage() {
    return getBrowserCultureLang();
  }

  determineColumnWidths(): object {
    const language = this._getBrowserCultureLang().toLowerCase();
    let baseLang = language.substr(0,2);
    let currentLangWidths = this.rentalEquipmentColumnWidths[baseLang]; // grab "base" language without regional specifcs at this point

    if(currentLangWidths == null || currentLangWidths == undefined) {
      currentLangWidths = this.rentalEquipmentColumnWidths.en; // english default
    }
    return currentLangWidths;
  }
}
