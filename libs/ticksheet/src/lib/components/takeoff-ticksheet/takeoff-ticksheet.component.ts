import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  HostListener
} from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { DxDataGridComponent } from 'node_modules/devextreme-angular';

@Component({
  selector: 'mep-takeoff-ticksheet',
  templateUrl: './takeoff-ticksheet.component.html',
  styleUrls: ['./takeoff-ticksheet.component.css']
})
export class TakeoffTicksheetComponent implements OnInit {
  @Output() takeoffTicksheetEvent = new EventEmitter();
  // todo type these anys after basic logic working
  // might have been more practical to type them first but oh well...
  items: any;
  systems: any;
  systems2: any;
  sizes: any;
  auditTrail: any;
  groupedSystems: any;
  filteredSizes: any;
  isGridClicked = false;
  @ViewChild('ticksheetGridView') tickSheetDataGrid: DxDataGridComponent;

  constructor() {
    this.systems = [
      {
        materialId: 'steelid1',
        systemId: 'systemid1',
        systemName: 'Chilled Water',
        styleid: 'styleid1',
        color: '#5484ed',
        icon: 'far fa-snowflake',
        name: 'Steel'
      },
      {
        materialId: 'copperid1',
        systemId: 'systemid1',
        systemName: 'Chilled Water',
        styleid: 'styleid1',
        color: '#5484ed',
        icon: 'fas fa-skull',
        name: 'Copper'
      },
      {
        materialId: 'steelid2',
        systemId: 'systemid2',
        systemName: 'Fire Alarm',
        styleid: 'styleid1',
        color: '#dc2127',
        icon: 'fas fa-bone',
        name: 'Carbon Steel'
      },
      {
        materialId: 'unobid2',
        systemId: 'systemid2',
        systemName: 'Fire Alarm',
        styleid: 'styleid1',
        color: '#dc2127',
        icon: 'fas fa-shield-alt',
        name: 'Unobtanium'
      }
    ];

    this.groupedSystems = new DataSource({
      store: this.systems,
      group: 'systemName'
    });

    this.items = [
      {
        id: 'itemid1',
        materialId: 'steelid1',
        name: 'Length of Pipe (steel)',
        type: 'length',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid2',
        materialId: 'steelid1',
        name: 'Hangers (steel)',
        type: 'count',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid3',
        materialId: 'copperid1',
        name: 'Length of Pipe (copper)',
        type: 'length',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid4',
        materialId: 'copperid1',
        name: 'Hangers (copper)',
        type: 'count',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid5',
        materialId: 'steelid2',
        name: 'Length of Pipe (carbon steel)',
        type: 'length',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid6',
        materialId: 'steelid2',
        name: 'Hangers (carbon steel)',
        type: 'count',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid7',
        materialId: 'unobid2',
        name: 'Length of Pipe (unobtanium)',
        type: 'length',
        sizes: ['sizeid3', 'sizeid4']
      },
      {
        id: 'itemid8',
        materialId: 'unobid2',
        name: 'Hangers (unobtanium)',
        type: 'count',
        sizes: ['sizeid3', 'sizeid4']
      }
    ];

    this.sizes = [
      {
        id: 'sizeid1',
        name: '1/2'
      },
      {
        id: 'sizeid2',
        name: '1/4'
      },
      {
        id: 'sizeid3',
        name: '1/8'
      },
      {
        id: 'sizeid4',
        name: '1/16'
      }
    ];

    this.getFilteredItems = this.getFilteredItems.bind(this);
    this.getFilteredSizes = this.getFilteredSizes.bind(this);

    this.auditTrail = [
      {
        id: 'auditid1',
        takeoffId: 'takeoffid1',
        annotationGroupId: null,
        systemId: 'systemid1',
        systemName: 'Chilled Water',
        systemColor: '#5484ed',
        materialId: 'steelid1',
        materialIcon: 'far fa-snowflake',
        itemId: 'itemid1',
        itemName: 'Length of Pipe (steel)',
        sizeId: 'sizeid1',
        type: 'length',
        quantity: 100
      },
      {
        id: 'auditid2',
        takeoffId: 'takeoffid2',
        annotationGroupId: null,
        systemId: 'systemid2',
        systemName: 'Fire Alarm',
        systemColor: '#dc2127',
        materialId: 'unobid2',
        materialIcon: 'fas fa-shield-alt',
        itemId: 'itemid8',
        itemName: 'Hangers (unobtanium)',
        sizeId: 'sizeid3',
        type: 'count',
        quantity: 5
      }
    ];
  }

  ngOnInit() {

  }

  @HostListener('document:click', ['$event'])
  onCLick(event) {
    if (!this.isGridClicked) {
      if(this.tickSheetDataGrid.instance.hasEditData()){
        this.cancelEdit();
      }
      else{
        this.cancelEdit();
      }
    }
    this.isGridClicked = false;
  }

  @HostListener('click', ["$event"])
  clickInside(event) {
    this.isGridClicked = true;
    event.stopPropagation();
  }

  onContentReady(e) {
    e.component.columnOption('command:edit', {
      visible: false
    });
  }

  onEditingStart(e) {
    // e.component.columnOption('command:edit', {
    //   visibleIndex: -1,
    //   width: 70,
    //   visible: true
    // });
  }

  addItem(event) {
    this.tickSheetDataGrid.instance.addRow();
    event.stopPropagation();
  }

  startRun(data) {
    this.saveData();
    console.log(data);
    this.takeoffTicksheetEvent.emit(data);
  }

  rowClicked(event) {
  //  event.stopPropagation();
    this.isGridClicked = true;
    event.component.editRow(event.rowIndex);
    console.log(event);
  }

  saveData() {
    this.tickSheetDataGrid.instance.saveEditData();
  }

  deleteRow(event, data) {
    this.tickSheetDataGrid.instance.deleteRow(data.rowIndex);
  }

  cancelEdit() {
    this.tickSheetDataGrid.instance.cancelEditData();
  }

  onRowUpdating(event) {
    console.log(event);
    if (event.oldData && event.newData) {
      const newRecord = this.consolidateChanges(event.oldData, event.newData);
      this.updateRecord(newRecord);
    } else {
      this.updateRecord(event.data);
      //save event this.auditTrail.push(newRecord)
    }
  }

  updateRecord(newRecord) {
    const item = this.getItemById(newRecord.itemId);
    newRecord.type = item.type;
    newRecord.itemName = item.name;

    //do more with the new record, send command to canvas to update properties
    //call out to db
    this.mockSaveRecord(newRecord);
  }

  mockSaveRecord(newRecord) {
    if (newRecord.id) {
      const updateItem = this.auditTrail.find(
        this.findIndexToUpdate,
        newRecord.id
      );

      const index = this.auditTrail.indexOf(updateItem);
      if (index > 0) this.auditTrail[index] = newRecord;
    }
  }

  findIndexToUpdate(newItem) {
    return newItem.id === this;
  }

  consolidateChanges(oldData, newData) {
    for (const property in oldData) {
      if (!newData.hasOwnProperty(property)) {
        newData[property] = oldData[property];
      }
    }
    return newData;
  }

  getFilteredItems(options) {
    const x = {
      store: this.items,
      filter: options.data ? ['materialId', '=', options.data.materialId] : null
    };
    return x;
  }

  getFilteredSizes(options) {
    const x = {
      store: this.sizes,
      filter: options.data ? ['id', '=', options.data.sizeId] : null
    };
    return x;
  }

  onEditorPreparing(e) {
    if (e.parentType === 'dataRow' && e.dataField === 'itemId') {
      e.editorOptions.disabled =
        e.row.data && e.row.data.materialId === undefined;
    }
    if (e.parentType === 'dataRow' && e.dataField === 'sizeId') {
      e.editorOptions.disabled =
        (e.row.data && e.row.data.itemId === undefined) ||
        e.row.data.itemId === null;
      if (e.row.data.itemId !== undefined && e.row.data.itemId !== null) {
        e.row.data.type = this.getItemTypeById(e.row.data.itemId);
      }
    }
  }

  onQuantityChanged(evt: any, data: any): void {
    data.setValue(evt.value);
  }

  setMaterialValue(rowData: any, value: any): void {
    rowData.itemId = null;
    (<any>this).defaultSetCellValue(rowData, value);
  }

  setItemValue(rowData: any, value: any): void {
    rowData.sizeId = null;
    (<any>this).defaultSetCellValue(rowData, value);
  }

  systemChanged(event, item, setValueMethod) {
    const material = this.getMaterialById(event.value);

    item.materialId = event.value;

    item.systemColor = material.color;
    item.materialIcon = material.icon;
    item.systemId = material.systemId;
    item.systemName = material.systemName;
    item.styleId = material.styleId;
    item.itemId = null;
    setValueMethod(event.value);
    console.log(event);
  }

  private getMaterialById(id) {
    for (const mat of this.systems) {
      if (mat.materialId === id) {
        return mat;
      }
    }
  }

  private getItemTypeById(itemId) {
    const item = this.getItemById(itemId);
    return item.type;
  }

  private getItemById(id) {
    for (const item of this.items) {
      if (item.id === id) {
        return item;
      }
    }
  }
}
