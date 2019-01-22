import { element } from 'protractor';
import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  HostListener,
  Input,
  OnDestroy
} from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { takeWhile, withLatestFrom, flatMap } from 'rxjs/operators';
import { DomSanitizer } from '@angular/platform-browser';
import { FlatConfigMaterialView, ToolsService, HELP_MESSAGE, COMMAND, EstimatesFacade, ConfigureMaterialFacade, TakeoffPartView, CustomItem, CanvasCommand, FittingDetail, ItemService } from '@hcworkspace/persist';
import { ToastService } from '@hcworkspace/toast';


@Component({
  selector: 'mep-takeoff-ticksheet',
  templateUrl: './takeoff-ticksheet.component.html',
  styleUrls: ['./takeoff-ticksheet.component.scss']
})
export class TakeoffTicksheetComponent implements OnInit, OnDestroy {
  @Input() enableOST = false;
  @Input() activeDrawing: any;
  @Input() activeAuditTrail: any;
  @Input() activeCommand: CanvasCommand;

  @Output() takeoffTicksheetEvent = new EventEmitter();
  @Output() takeoffTicksheetDataEvent = new EventEmitter();
  // todo type these anys after basic logic working
  // might have been more practical to type them first but oh well...
  items: TakeoffPartView[];
  systems: FlatConfigMaterialView[];
  auditTrail: any;
  groupedSystems: any;
  filteredSizes: any;
  isGridClicked = false;
  showSearch = false;
  //not sure of a better way to test these built in devextreme handlers
  //so I'm setting a bool and asserting against it.
  //todo make more better
  addRowInit = false;
  addItemEvent = false;
  isEditing = false;
  editIndex = null;
  drawMode = true;  //default to draw takeoff mode
  selectedEstimates$ = this.estimatesService.selectedEstimates$;
  loadedFlat$ = this.configureFacade.loadedFlat$;
  allConfigureFlat$ = this.configureFacade.allConfigureMaterialFlat$;
  configureMaterialParts$ = this.configureFacade.allConfigureMaterialParts$;
  sizes$ = this.configureFacade.allItemSizes$;
  private alive = true;
  createItemName: string;
  createItemVisible: boolean;
  searchVisible: boolean;
  currentKey = -1;

  appendExistingTakeoff = true;

  @ViewChild('ticksheetGridView') tickSheetDataGrid;
  @ViewChild('tbQuantity') tbQuantity;
  @ViewChild('groupedSystemsSelectBox') groupedSystemsSelectBox;
  @ViewChild('groupedItemsSelectBox') groupedItemsSelectBox;
  @ViewChild('sizesSelectBox') sizesSelectBox;

  constructor(
    private estimatesService: EstimatesFacade,
    public sanitizer: DomSanitizer,
    private toolsService: ToolsService,
    private configureFacade: ConfigureMaterialFacade,
    private toastService: ToastService,
    //private itemService: ItemService,

  ) { }

  ngOnInit() {
    //devnote: these are our flattened systems for the ticksheet
    this.loadConfiguredMaterials();
    this.onloadConfiguredMaterials();
    this.loadConfigureMaterialParts();
    this.onloadConfigureMaterialParts();
    this.onloadPriceAndLabor();
    //this.getSelectedMaterialPart = this.getSelectedMaterialPart.bind(this);
  }

  createCustomItem(itemName: string) {
    this.createItemName = itemName;
    this.searchVisible = true;
  }

  loadConfiguredMaterials() {
    this.selectedEstimates$.pipe(takeWhile(() => this.alive)).subscribe(estimate => {
      if (estimate) {
        this.configureFacade.loadAllFlat(estimate.id);
      }
    });
  }

  loadConfigureMaterialParts() {
    this.configureFacade.selectedSystemMaterial$.pipe(takeWhile(() => this.alive)).subscribe(id => {
      if (id) {
        this.configureFacade.loadConfigureMaterialParts(id);
      }
    })
  }

  onloadPriceAndLabor() {
    this.configureFacade.takeoffItemPricing$.pipe(takeWhile(() => this.alive)).subscribe(pricing => {
      if (pricing) {
        this.tickSheetDataGrid.instance.cellValue(pricing.key, 'unitPrice', pricing.price);
        this.tickSheetDataGrid.instance.cellValue(pricing.key, 'unitLabor', pricing.labor);
        // recalculate totals
        const quantity = this.tickSheetDataGrid.instance.cellValue(pricing.key, 'quantity');
        const totalLabor = quantity * pricing.labor;
        const totalPrice = quantity * pricing.price;
        this.tickSheetDataGrid.instance.cellValue(pricing.key, 'priceTotal', totalPrice);
        this.tickSheetDataGrid.instance.cellValue(pricing.key, 'laborTotal', totalLabor);
      }
    })
  }

  onloadConfiguredMaterials() {
    //devnote: example of tuple, also used in license>customer.component
    this.configureFacade.loadedFlat$.pipe(takeWhile(() => this.alive), withLatestFrom(this.configureFacade.allConfigureMaterialFlat$))
      .subscribe(([isLoadedFlat, allConfigureFlat]) => {
        if (isLoadedFlat) {

          if (allConfigureFlat) {
            this.systems = allConfigureFlat;
            this.groupedSystems = new DataSource({
              store: this.systems,
              group: 'systemName'
            });
            this.toastService.success('Ticksheet systems loaded');
          }
        }
      });
  }

  // onloadConfigureMaterialParts() {
  //   this.configureFacade.loadedConfigureMaterialParts$.pipe(takeWhile(() => this.alive), withLatestFrom(this.configureFacade.allConfigureMaterialParts$))
  //     .subscribe(([isLoaded, parts]) => {
  //       if (isLoaded) {
  //         this.items = parts;
  //       }
  //     });
  // }

  onloadConfigureMaterialParts() {
    this.configureFacade.allConfigureMaterialParts$.pipe(takeWhile(() => this.alive))
      .subscribe(parts => {
        this.items = parts;
      });
  }

  @HostListener('document:click', ['$event'])
  onCLick() {
    if (!this.isGridClicked) {
      this.cancelEdit();
    } else {
      this.isGridClicked = false;
    }
  }

  @HostListener('click', ['$event'])
  clickInside(event) {
    this.isGridClicked = true;
    event.stopPropagation();
  }

  onEditingStart(e) {
    this.editIndex = e.component.getRowIndexByKey(e.key);
    this.configureFacade.selectConfigureMaterial(e.data.systemId, e.data.materialJointId);
    const target = e.data.itemId;

    this.configureFacade.loadedConfigureMaterialParts$.pipe(takeWhile(() => this.alive), withLatestFrom(this.configureFacade.allConfigureMaterialParts$))
      .subscribe(([isLoaded, parts]) => {
        if (isLoaded && parts.findIndex(x => x.fittingEntryId === target) !== -1) {
          this.configureFacade.selectTakeoffItem(target);
        }
      })
  }

  setDrawMode(drawMode) {
    this.drawMode = drawMode;
    if (!drawMode) {
      this.tickSheetDataGrid.instance.focus(this.tickSheetDataGrid.instance.getCellElement(this.editIndex, 3));
      window.setTimeout(() => {
        this.tbQuantity.instance.focus();
      }, 200);

    }
  }

  onInitNewRow(event) {
    event.data.takeoffId = this.toolsService.newGuid();
    event.data.id = this.toolsService.newGuid();
    this.addRowInit = true;
    event.data.quantity = 0;
    //to save keystrokes/speed of ticksheet, we're settting values in the next row to
    //previous row
    if (this.activeAuditTrail.length > 0) {
      event.data.systemColor = this.activeAuditTrail[0].systemColor;
      event.data.materialIcon = this.activeAuditTrail[0].materialIcon;
      event.data.systemId = this.activeAuditTrail[0].systemId;
      event.data.systemName = this.activeAuditTrail[0].systemName;
      event.data.styleId = this.activeAuditTrail[0].styleId;
      event.data.materialJointId = this.activeAuditTrail[0].materialJointId;
      event.data.materialId = this.activeAuditTrail[0].systemId;
      this.configureFacade.selectConfigureMaterial(event.data.materialId, event.data.materialJointId);
    }
    else {
      // items and sizes need to be cleared
      this.configureFacade.resetSelectedMaterial();
    }
  }


  onRowPrepared(e) {
    if (e.rowType === 'data' && this.activeCommand && this.activeCommand.commandArgs && e.data.id === this.activeCommand.commandArgs.groupId) {
        e.rowElement.style.backgroundColor = '#fffae3';
    }
}


  addItem(event) {
    this.tickSheetDataGrid.instance.addRow();
    event.stopPropagation();
    this.addItemEvent = this.isEditing = true;
  }

  startRun(data) {
    const validateResult = this.tickSheetDataGrid.instance.getController("validating").validate(true);
    if (validateResult) {
      console.log(data);
      if(this.appendExistingTakeoff && data.data.quantity !== 0){
        data.data.isAddition = true;
      }
      else{
        data.data.isAddition = false;
      }
      const command = this.toolsService.buildAddTakeoffCommand(data.data);
      data.data.takeoffId = data.data.takeoffId ? data.data.takeoffId : command.commandArgs.takeoffId;

      this.saveData();

      if(!this.activeCommand){
        this.activeCommand = command;
        this.tickSheetDataGrid.instance.repaint();
      }
      this.takeoffTicksheetEvent.emit({
        command: command
      });



    }
  }

  onCellPrepared(event) {
    if (event.data) {
      event.data.isValid = this.isValidRecord(event.data);
    }
  }
  // devnote: recent article on how to handle selected row highlight
  // https://www.devexpress.com/Support/Center/Question/Details/T641429/datagrid-how-to-highlight-an-entire-row-on-a-cell-click-in-editing-mode-in-angular
  rowClicked(event) {
    this.isGridClicked = this.isEditing = true;
    event.component.editRow(event.rowIndex);
    if (event.rowType !== "data")
      return;
    if (this.currentKey > -1 && this.currentKey !== event.key) {
      const prevIndex = event.component.getRowIndexByKey(this.currentKey);
      event.component.getRowElement(prevIndex).forEach(el => el.classList.remove("customColor"));

    }
    this.currentKey = event.key;
    setTimeout(() => {
      const index = event.component.getRowIndexByKey(this.currentKey);
      event.component.getRowElement(index).forEach(el => el.classList.add("customColor"));
    }, 0);
  }

  rowPreparedHandler(event) {
    if (event.rowType !== "data")
      return;

    setTimeout(() => {
      const isEditing = event.rowElement.querySelector(".dx-focused") != null;
      if (isEditing && !event.rowElement.classList.contains("customColor")) { // a new row is editing
        const prevIndex = event.component.getRowIndexByKey(this.currentKey);
        event.component.getRowElement(prevIndex).forEach(el => el.classList.remove("customColor"));
        event.rowElement.classList.add("customColor");
        this.currentKey = event.key;
      }
    }, 50);
  }

  saveData() {
    this.tickSheetDataGrid.instance.saveEditData();
    this.isEditing = false;
  }

  deleteRow(row, data) {
    if (data.data.takeoffId) {
      const command = this.toolsService.buildSimpleCommand(COMMAND.deleteByTakeoffId, data.data.takeoffId);
      this.takeoffTicksheetEvent.emit({ command: command, message: null });

    }
    this.tickSheetDataGrid.instance.deleteRow(data.row.rowIndex);
  }

  cancelEdit() {
    this.tickSheetDataGrid.instance.cancelEditData();
    this.isEditing = false;
  }

  onRowUpdating(event) {
    console.log(event);
    if (event.oldData && event.newData) {
      const newRecord = this.consolidateChanges(event.oldData, event.newData);
      this.updateRecord(newRecord);
    } else {
      this.updateRecord(event.data);
    }
  }

  updateRecord(record) {
    const item = this.getItemById(record.itemId);
    //  record.type = this.getItemTypeById(record.itemId);
    record.itemName = item.itemName;
    this.saveRecord(record);
    // const item = this.getItemById(record.itemId);
    // record.type = item.shortDescription.toLowerCase().indexOf("pipe") === -1 ? 'count' : 'length';//this.getItemTypeById(record.itemId);
    // record.itemName = item.itemName;
    // this.saveRecord(record);
    // this.configureMaterialParts$.pipe(takeWhile(() => this.alive)).subscribe(takeoffPartView => {
    //   const targetRec = takeoffPartView.find(x => x.fittingEntryId === record.itemId);
    //   record.type = targetRec.shortDescription.toLowerCase().indexOf("pipe") === -1 ? 'count' : 'length';//this.getItemTypeById(record.itemId);
    //   record.itemName = targetRec.itemName;
    //   this.saveRecord(record);
    // });

  }

  saveRecord(newRecord) {
    if (newRecord.id) {
      const updateItem = this.activeAuditTrail.find(
        this.findIndexToUpdate,
        newRecord.id
      );

      const index = this.activeAuditTrail.indexOf(updateItem);
      if (index > 0) this.activeAuditTrail[index] = newRecord;

      this.takeoffTicksheetDataEvent.emit(newRecord);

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

  isValidRecord(record) {
    if (record) {
      let isValid = true;
      if (
        !record.systemId ||
        !record.materialId ||
        !record.itemId ||
        !record.sizeId
      )
        isValid = false;

      return isValid;
    }
    return false;
  }

  onQuantityChanged(evt: any, data: any): void {
    data.setValue(evt.value);
    // recalculate price and labor totals based on quantity
    const labor = data.data.unitLabor;
    const price = data.data.unitPrice;
    const totalPrice = price * evt.value;
    const totalLabor = labor * evt.value;
    const targetRow = data.rowIndex;

    this.tickSheetDataGrid.instance.cellValue(targetRow, 'priceTotal', totalPrice);
    this.tickSheetDataGrid.instance.cellValue(targetRow, 'laborTotal', totalLabor);
  }

  setMaterialValue(rowData: any, value: any): void {
    rowData.itemId = null;
    (<any>this).defaultSetCellValue(rowData, value);
  }

  setItemValue(rowData: any, value: any): void {
    rowData.sizeId = null;
    (<any>this).defaultSetCellValue(rowData, value);
  }

  setSizeValue(rowData: any, value: any): void {
    (<any>this).defaultSetCellValue(rowData, value);
  }

  systemChanged(event, item, setValueMethod) {
    const material = this.getMaterialById(event.value); //fetching configurematerial record by materialjointid
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemColor', material.color);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'materialIcon', material.icon);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemId', material.systemId);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemName', material.systemName);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'styleId', material.styleId);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'materialJointId', material.materialJointId);
    //setValueMethod(event.value);//materialjointid
    setValueMethod(material.systemId);//configurematerialid
    console.log(event);

    this.configureFacade.selectConfigureMaterial(material.systemId, material.materialJointId);
  }

  // takeoffItemChanged(event, ekp, setValueMethod) {
  //   const itemType = this.getItemTypeById(event.value);
  //   this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'type', itemType);
  //   this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'fittingEntryId', event.value);
  //   setValueMethod(event.value);
  //   this.configureFacade.selectTakeoffItem(event.value);
  // }

  takeoffItemChanged(event, ekp, setValueMethod) {
    if (event.fittingEntryId) {
      const itemType = event.type;
      this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'type', itemType);
      this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'fittingEntryId', event.fittingEntryId);
      setValueMethod(event.fittingEntryId);
      this.configureFacade.selectTakeoffItem(event.fittingEntryId);
    }
    else {
      this.createCustomItem(event.name);
    }
  }

  itemSizeChanged(event, ekp, setValueMethod) {
    setValueMethod(event.value);
    // event.data.isValid = this.isValidRecord(event.data);  there's no data at least when in ticksheet standalone mode
    this.configureFacade.selectItemSize(event.value, ekp.row.rowIndex);
  }

  private getMaterialById(id) {
    for (const mat of this.systems) {
      if (mat.materialJointId === id) {
        return mat;
      }
    }
  }

  getItemById(id: string): TakeoffPartView {
    const target = this.items.find(x => x.fittingEntryId === id);
    return target;
  }

  onCreateNewItem(item: CustomItem) {
    this.createItemVisible = false;
    this.configureFacade.createNewItem(item);
  }

  onAddBDItem(fittingEntryId: string) {
    this.configureFacade.createNewBDItem(fittingEntryId);
  }

  onCancelNewItem() {
    this.createItemVisible = false;
  }

  addTag(name) {
    return { name: name, tag: true };
  }

  onSearch(search) {
    this.createItemName = search;
  }

  searchCancelItem(e) {
    this.searchVisible = false;

  }

  searchCreateNewItem(e) {
    this.searchVisible = false;
    this.createItemName = e;
    this.createItemVisible = true;
  }

  ngOnDestroy() {
    this.configureFacade.unloadPricing();
    this.alive = false;
  }

}
