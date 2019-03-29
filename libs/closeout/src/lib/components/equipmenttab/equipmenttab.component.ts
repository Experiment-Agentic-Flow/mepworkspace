import { RateTypeModel } from './../../models/ratetype.model';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import CustomStore from 'devextreme/data/custom_store';
import { Component, OnInit, Output, EventEmitter, Inject, LOCALE_ID } from '@angular/core';
import { CloseoutFacade, UpdatablePropertyNamesEquipment, NewEquipmentViewModel } from '@hcworkspace/persist';
import { EquipmentPayloadModel, EquipmentViewModel, RateType } from '@hcworkspace/persist';
import { getLocaleCurrencySymbol } from '@angular/common';
 
 
@Component({
  selector: 'mep-equipmenttab',
  templateUrl: './equipmenttab.component.html',
  styleUrls: ['./equipmenttab.component.scss']
})
export class EquipmenttabComponent implements OnInit {

  @Output() saveEquipment: EventEmitter<EquipmentPayloadModel> = new EventEmitter();
  dataSource;
  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  updatedEquipmentPayload: EquipmentPayloadModel
  equipmentAsync = this.closeoutFacade.equipment$;
  currencyCode: string;
  rateTypesData: any;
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
  constructor(private closeoutFacade: CloseoutFacade, @Inject(LOCALE_ID) public locale: string) { }

  ngOnInit() {
   
    this.closeoutFacade.equipment$.subscribe((data) => {
      this.updatedEquipmentPayload = data;

      this.dataSource = new DataSource({
        store: new ArrayStore(
          {
            data: data.equipmentList.map(equipmentItem => new NewEquipmentViewModel(equipmentItem)),
            key: 'id',
            onUpdating: (key, update) => this.dataSourceUpdating(key, update) 
            //onRemoving: (key) => this.dataSourceDeleting(key)
          }),
      });

      this.dataSource.load().done(() => { });
    });
    this.initRateTypeOptions();
    this.currencyCode = getLocaleCurrencySymbol(this.locale);
    //devnote: reference: https://js.devexpress.com/Demos/WidgetsGallery/Demo/DataGrid/CRUDOperations/Angular/Light/
    //https://js.devexpress.com/Documentation/ApiReference/Data_Layer/ArrayStore/Configuration/

  }
  deleteRow(data) {
    this.dataSourceDeleting(data.row.rowIndex);
  }
  // dataSourceDeleting(key: string) {
  //   const equipmentListIndex = this.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);
  //   this.updatedEquipmentPayload.equipmentList[equipmentListIndex].delete = true;
  //   this.saveEquipment.emit(this.updatedEquipmentPayload);
  // }
  
  dataSourceDeleting(index: number) {
    this.updatedEquipmentPayload.equipmentList[index].delete = true;
    this.saveEquipment.emit(this.updatedEquipmentPayload);
  }
  dataSourceUpdating(key: string, update: Partial<Pick<EquipmentViewModel, UpdatablePropertyNamesEquipment>>) {
    const equipmentListIndex = this.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);

    switch (Object.keys(update)[0]) {
      case 'equipment':
        {
          this.updatedEquipmentPayload.equipmentList[equipmentListIndex].equipment = update.equipment;
          this.saveEquipment.emit(this.updatedEquipmentPayload);
          break;
        }
      case 'quantity':
        {
          this.updatedEquipmentPayload.equipmentList[equipmentListIndex].quantity = update.quantity;
          this.saveEquipment.emit(this.updatedEquipmentPayload);
          break;
        }
      case 'rentalLength':
        {
          this.updatedEquipmentPayload.equipmentList[equipmentListIndex].rentalLength = update.rentalLength;
          this.saveEquipment.emit(this.updatedEquipmentPayload);
          break;
        }
      case 'rateType':
        {
          this.updatedEquipmentPayload.equipmentList[equipmentListIndex].rateType = update.rateType;
          this.saveEquipment.emit(this.updatedEquipmentPayload);
          break;
        }
      case 'rentalRate':
        {
          this.updatedEquipmentPayload.equipmentList[equipmentListIndex].rentalRate = update.rentalRate;
          this.saveEquipment.emit(this.updatedEquipmentPayload);
          break;
        }
      case 'tax':
        {
          this.updatedEquipmentPayload.equipmentList[equipmentListIndex].tax = update.tax;
          this.saveEquipment.emit(this.updatedEquipmentPayload);
          break;
        }
      case 'overhead':
        {
          this.updatedEquipmentPayload.equipmentList[equipmentListIndex].overhead = update.overhead;
          this.saveEquipment.emit(this.updatedEquipmentPayload);
          break;
        }
      case 'markup':
        {
          this.updatedEquipmentPayload.equipmentList[equipmentListIndex].markup = update.markup;
          this.saveEquipment.emit(this.updatedEquipmentPayload);
          break;
        }
    }

  }

  addEquipment() {
    this.updatedEquipmentPayload.equipmentList.push(this.newEquipment);
    this.saveEquipment.emit(this.updatedEquipmentPayload);
  }

  initRateTypeOptions() {
    const ratetypes = Array<string>();
    for (const key in RateType) {
      if (RateType.hasOwnProperty(key)) {
        ratetypes.push(RateType[key].toString());
      }
    }
    const rateTypeList = new Array<RateTypeModel>();

    ratetypes.forEach(x => {
      const rateTypeModel = new RateTypeModel();
      rateTypeModel.Text = x;
      rateTypeModel.Value = x;
      rateTypeList.push(rateTypeModel)
    });

    this.rateTypesData = {
        paginate: true,
        store: new CustomStore({
            key: "Value",
            loadMode: "raw",
            load: () => rateTypeList 
        })
    };
  }

  // penciled in here if we turn it tup
  // onExporting(e) {
  //   e.component.beginUpdate();
  // };

  // onExported(e) {
  //   e.component.endUpdate();
  // }

  onCellPrepared(e) {
    if (e.rowType === 'data' && (e.columnIndex === 5 || e.columnIndex === 9)) {
      e.cellElement.bgColor = '#f7f8fa';
    }
  }

}
