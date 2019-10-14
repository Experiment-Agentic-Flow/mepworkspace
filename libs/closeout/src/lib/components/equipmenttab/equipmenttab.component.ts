import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Component, OnInit, Output, EventEmitter, Input, OnDestroy, ViewChild } from '@angular/core';
import { CloseoutFacade, UpdatablePropertyNamesEquipment, NewEquipmentViewModel, LicenseFacade, FeatureToggleData } from '@hcworkspace/persist';
import { EquipmentPayloadModel, EquipmentViewModel, RateType } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { map, takeWhile, take } from "rxjs/operators";
import { DxDataGridComponent } from 'devextreme-angular';


@Component({
  selector: 'mep-equipmenttab',
  templateUrl: './equipmenttab.component.html',
  styleUrls: ['./equipmenttab.component.scss']
})
export class EquipmenttabComponent implements OnInit, OnDestroy {
  @Input() currencyCode: string;
  @Output() saveEquipment: EventEmitter<EquipmentPayloadModel> = new EventEmitter();
  currentDate = Date.now();
  currentFilter = { key: 'auto', name: 'Immediately' };
  updatedEquipmentPayload: EquipmentPayloadModel;
  equipmentAsync = this.closeoutFacade.equipment$;

  rateTypesData: string[] = [...Object.values(RateType)];
  newEquipment: EquipmentViewModel = {
    id: null,
    equipment: '[Add Rental Equipment]',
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
  public dataSource$: Observable<DataSource>;
  private readonly keyFieldName = 'id';
  @ViewChild(DxDataGridComponent, { static: true }) dataGrid: DxDataGridComponent;
  alive = true;
  added = false;
  gridRowLength: number;
  isUkFlag: boolean;
  
  constructor(private closeoutFacade: CloseoutFacade, private licenseFacade: LicenseFacade) { 
    this.licenseFacade.isUkLicenseFlag$.pipe(     
      take(1))
      .subscribe(flag => this.isUkFlag = flag);
  }

  ngOnInit() {
    //devnote: reference: https://js.devexpress.com/Demos/WidgetsGallery/Demo/DataGrid/CRUDOperations/Angular/Light/
    //https://js.devexpress.com/Documentation/ApiReference/Data_Layer/ArrayStore/Configuration/

    this.dataSource$ = this.closeoutFacade.equipment$.pipe(
      map(data => new DataSource({
        store: new ArrayStore({
          data: data.equipmentList.map(equipmentItem => new NewEquipmentViewModel(equipmentItem)),
          key: this.keyFieldName,
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        })
      }))
    );

    this.closeoutFacade.equipment$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.updatedEquipmentPayload =  {...x};
    });
  }

  deleteRow(data) {
    this.dataSourceDeleting(data.row.rowIndex);
  }


  dataSourceDeleting(index: number) {
    this.updatedEquipmentPayload.equipmentList[index].delete = true;
    this.saveEquipment.emit(this.updatedEquipmentPayload);
  }

  dataSourceUpdating(key: string, update: Partial<Pick<EquipmentViewModel, UpdatablePropertyNamesEquipment>>) {
    const equipmentListIndex = this.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);

    switch (Object.keys(update)[0]) {
      case 'equipment':
        {
          if (update.equipment !== undefined) {
            this.updatedEquipmentPayload.equipmentList[equipmentListIndex].equipment = update.equipment;
          }
          break;

        }
      case 'quantity':
        {
          if (update.quantity !== undefined) {
            this.updatedEquipmentPayload.equipmentList[equipmentListIndex].quantity = update.quantity;
          }
          break;
        }
      case 'rentalLength':
        {
          if (update.rentalLength !== undefined) {
            this.updatedEquipmentPayload.equipmentList[equipmentListIndex].rentalLength = update.rentalLength;
          }
          break;
        }
      case 'rateType':
        {
          if (update.rateType !== undefined) {
            this.updatedEquipmentPayload.equipmentList[equipmentListIndex].rateType = update.rateType;
          }
          break;
        }
      case 'rentalRate':
        {
          if (update.rentalRate !== undefined) {
            this.updatedEquipmentPayload.equipmentList[equipmentListIndex].rentalRate = update.rentalRate;
          }
          break;
        }
      case 'tax':
        {
          if (update.tax !== undefined) {
            this.updatedEquipmentPayload.equipmentList[equipmentListIndex].tax = update.tax;
          }
          break;
        }
      case 'overhead':
        {

          if (update.overhead !== undefined) {
            this.updatedEquipmentPayload.equipmentList[equipmentListIndex].overhead = update.overhead;
          }
          break;
        }
      case 'markup':
        {
          if (update.markup !== undefined) {
            this.updatedEquipmentPayload.equipmentList[equipmentListIndex].markup = update.markup;
          }
          break;
        }
    }
    this.saveEquipment.emit(this.updatedEquipmentPayload);
  }

  addEquipment() {
    this.updatedEquipmentPayload.equipmentList.push(this.newEquipment);
    this.saveEquipment.emit(this.updatedEquipmentPayload);
    this.added = true;
  }

  //devnote: https://www.devexpress.com/Support/Center/Question/Details/T665541/datagrid-how-to-select-all-text-in-editor
  //https://stackblitz.com/edit/angular-5m1gyj?file=src%2Fapp%2Fapp.component.html
  //** */https://www.devexpress.com/Support/Center/Question/Details/T494474/dxdatagrid-how-to-select-all-text-when-a-cell-is-focused
  onEditorPreparing(e) {
    if (e.dataField !== "rateType" && e.parentType === "dataRow") {

      e.editorOptions.onFocusIn = function (args) {
        args.element.querySelector('.dx-texteditor-input').select();
      }
    }
  }

  onKeyPress(e) {
    if (e.event.keyCode === 46) {
      e.event.preventDefault();
    }
  }

  onContentReady(e) {  
    if (this.isUkFlag) {
      this.dataGrid.instance.columnOption("tax", "visible", false);
      this.dataGrid.instance.columnOption("overhead", "visible", false);
    }
    
    const gridRowLengthCurrent = this.gridRowLength - 1;
    this.gridRowLength = this.dataGrid.instance.totalCount() - 1;
    if (this.gridRowLength !== gridRowLengthCurrent) {//don't do this twice as onContentReady fires mulitple times

      //console.log("gridRowLength "+this.gridRowLength)
      if (this.added) {
        this.added = false;
        setTimeout(() => {
          const cell = this.dataGrid.instance.getCellElement(this.gridRowLength, 'equipment');
          this.dataGrid.instance.focus(cell);
          this.dataGrid.instance.editCell(this.gridRowLength, 'equipment');
        }, 700);
      }
    }   
  }

  ngOnDestroy() {
    this.alive = false;
  }

}


