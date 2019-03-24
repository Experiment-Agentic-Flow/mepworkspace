
import { ToastService } from '@hcworkspace/utils-common';
import { Component, OnInit, Input, Output, EventEmitter, ViewEncapsulation, InjectionToken, Inject} from '@angular/core';
import { EquipmentPayloadModel, EquipmentViewModel, RateType } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { Pipe, PipeTransform } from '@angular/core';
import { getCurrencySymbol, getLocaleCurrencySymbol } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
 

@Component({
  selector: 'mep-equipment',
  templateUrl: './equipment.component.html',
  styleUrls: ['./equipment.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class EquipmentComponent implements OnInit {
  //devnote: https://github.com/swimlane/ngx-datatable

  @Input() equipment: Observable<EquipmentPayloadModel>;
  @Input() equipmentList: Observable<EquipmentViewModel>;
  @Output() saveEquipment: EventEmitter<EquipmentPayloadModel> = new EventEmitter();
   

  newEquipment: EquipmentViewModel = {
    id: null,
    estimateId: null,
    equipment: '[Add Equipment]',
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
  };

  currencyCode: string;  
  editing = {};
  selected: any[] = [];

  equipmentPayloadModel: EquipmentPayloadModel;
  rows: Observable<EquipmentViewModel>;
  updatedEquipmentPayload: EquipmentPayloadModel
  rateTypes: string[];
  columns = [];
  constructor(private toastService: ToastService, @Inject(LOCALE_ID) public locale: string) {
    this.addEquipment = this.addEquipment.bind(this);
  }

  ngOnInit() {
    this.currencyCode = getLocaleCurrencySymbol(this.locale);  
    this.rows = this.equipmentList;
    //devnote: so we can update and send to parent
    this.equipment.subscribe(x => {
      this.updatedEquipmentPayload = x;
    });

    this.initRateTypeOptions();
  }

  initRateTypeOptions() {
    const ratetypes = Array<string>();
    for (const key in RateType) {
      if (RateType.hasOwnProperty(key)) {
        ratetypes.push(RateType[key].toString());
      }
    }
    this.rateTypes = ratetypes;
  }

  updateValue(event, cell, rowIndex) {
    const inputsAreValid: boolean = this.validateForm();
    //console.log('inline editing rowIndex', rowIndex)
    if (!inputsAreValid) {
      this.editing[rowIndex + '-' + cell] = false;
      //alert(cell + ' value is required');
      const msg = cell + ' value is required';
      this.toastService.warning(msg);
    }
    if (inputsAreValid) {
      this.editing[rowIndex + '-' + cell] = false;
      // this.rows[rowIndex][cell] = event.target.value;
      // this.rows = [...this.rows];
      this.equipment.subscribe(z => {

        this.rows.subscribe(y => {
          if (z.equipmentList[rowIndex].id === y[rowIndex].id) {
            z.equipmentList[rowIndex] = y[rowIndex];
            z.equipmentList[rowIndex][cell] = event.target.value;
            this.updatedEquipmentPayload = z;
          }
        });
      });
      this.saveEquipment.emit(this.updatedEquipmentPayload);
    }
    //console.log('UPDATED!', this.rows[rowIndex][cell]);
  }

  deleteEquipment(rowIndex) {
    this.equipment.subscribe(x => {
      x.equipmentList[rowIndex].delete = true;
      this.updatedEquipmentPayload = x;
    });
    this.saveEquipment.emit(this.updatedEquipmentPayload);
  }


  addEquipment() {
    this.updatedEquipmentPayload.equipmentList.push(this.newEquipment);
    this.saveEquipment.emit(this.updatedEquipmentPayload);
  }


  onSelect(event) {
    console.log('Event: select', event, this.selected);
  }

  onActivate(event) {
    console.log('Event: activate', event);
  }

  validateForm() {
    const check = document.getElementsByTagName('input');
    const len = check.length;

    if (len > 0) { //len is 0 for rate type ddl that always has a value
      for (let i = 0; i < len; i++) {
        if (check[i].value === '') {
          return false;
        };
        return true;

      };
    }
    return true;
  }
}
export class CurrencySymbolPipe implements PipeTransform {
  transform(currencyCode: string, format: 'wide' | 'narrow' = 'narrow', locale?: string): any {
    return getCurrencySymbol(currencyCode, format, locale);
  }
}