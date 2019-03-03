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
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { DomSanitizer } from '@angular/platform-browser';
import {
  ToolsService,
  COMMAND,
  EstimatesFacade,
  TakeoffPartView,
  CanvasCommand,
  TicksheetService,
  PicklistsFacade,
  FlatSystemsView,
  CreateCustomItemModel,
  AuditTrailRecord,
  CreateJobItemModel,
} from '@hcworkspace/persist';

import { ToastService } from '@hcworkspace/toast';
import { NewItemViewModel, NewJobItemViewModel, CustomSizeViewModel } from '../../models/newitem-model';


@Component({
  selector: 'mep-takeoff-ticksheet',
  templateUrl: './takeoff-ticksheet.component.html',
  styleUrls: ['./takeoff-ticksheet.component.scss']
})
export class TakeoffTicksheetComponent implements OnInit, OnDestroy {
  @Input() enableOST = false;
  @Input() activeDrawing: any;
  @Input() activeAuditTrail: AuditTrailRecord[];
  @Input() activeCommand: CanvasCommand;

  @Output() takeoffTicksheetEvent = new EventEmitter();
  @Output() takeoffTicksheetDataEvent = new EventEmitter();

  items: TakeoffPartView[];
  systems: FlatSystemsView[];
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
  configureMaterialParts$ = this.picklistService.allPicklistParts$;
  sizes$ = this.picklistService.allItemSizes$;
  private alive = true;
  takeoffItemSizes: string[];
  addCustomSizeVisible: boolean;

  createItemName: string;
  createItem: NewItemViewModel;
  createItemVisible: boolean;
  searchVisible: boolean;
  currentKey = -1;
  createJobItemVisible: boolean;
  createJobItem: NewJobItemViewModel;
  customSizeItem: CustomSizeViewModel;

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
    private ticksheetService: TicksheetService,
    private toastService: ToastService,
    private picklistService:  PicklistsFacade,

  ) { }

  ngOnInit() {
    //devnote: these are our flattened systems for the ticksheet
    this.onLoadSystemPicklists();
    this.loadPicklistParts();
    this.onloadPicklistParts();
    this.onloadPriceAndLabor();
    this.loadItemSizes();
  }

  createCustomItem(itemName: string, jobItem: boolean) {
    this.createItemName = itemName;
    this.ticksheetService.searchItemProvided(itemName);
    if (!jobItem) {
      this.searchVisible = true;
    }
    else {
      this.createJobItemVisible = true;
      this.createJobItem = new NewJobItemViewModel();
      this.createJobItem.itemName = itemName;
    }
  }

  loadPicklistParts() {
    this.picklistService.takeoffPicklistId$.pipe( takeWhile( () => this.alive)).subscribe( id => {
      if (id) {
        this.picklistService.loadPickListParts();
      }
    })
  }

  onloadPicklistParts() {
    this.picklistService.allPicklistParts$.pipe( takeWhile(() => this.alive)).subscribe( parts => {
      this.items = parts;
    })
  }

  loadItemSizes() {
    this.picklistService.allItemSizes$.pipe( takeWhile(() => this.alive)).subscribe( sizes => {
      this.takeoffItemSizes = sizes;
    })
  }

  onloadPriceAndLabor() {
    this.picklistService.takeoffItemPricing$.pipe(takeWhile(() => this.alive)).subscribe(pricing => {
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

  onLoadSystemPicklists() {
    this.picklistService.loadedFlatSystems$.pipe( takeWhile( () => this.alive), withLatestFrom(this.picklistService.allFlatSystems$))
      .subscribe( ([isLoaded, allFlatSystems]) => {
        if (isLoaded && allFlatSystems) {
          this.systems = allFlatSystems;
          this.groupedSystems = new DataSource( {
            store: this.systems,
            group: 'systemName'
          });
          this.toastService.success('Ticksheet systems loaded');
        }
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

    this.picklistService.selectTakeoffPicklist(e.data.picklistId);
    const target = e.data.itemId;

    this.picklistService.loadedPicklistParts$.pipe(takeWhile(() => this.alive ), withLatestFrom(this.picklistService.allPicklistParts$))
      .subscribe(([isLoaded, parts]) => {
        if (isLoaded && parts.findIndex(x => x.fittingEntryId === target) !== -1) {
          this.picklistService.selectTakeoffItem(target);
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
      event.data.picklistId = this.activeAuditTrail[0].picklistId;
      // event.data.materialJointId = this.activeAuditTrail[0].materialJointId;
      // event.data.materialId = this.activeAuditTrail[0].systemId;
      this.picklistService.selectTakeoffPicklist(event.data.picklistId);
    }
    else {
      // items and sizes need to be cleared
      this.picklistService.resetSelectedPicklist();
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

      if (!this.activeCommand) {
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
    if (event.oldData && event.newData) {
      const newRecord = this.consolidateChanges(event.oldData, event.newData);
      this.updateRecord(newRecord);
    } else {
      this.updateRecord(event.data);
    }
  }

  updateRecord(record) {
    const item = this.getItemById(record.itemId);
    record.itemName = item.itemName;
    this.saveRecord(record);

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
        !record.systemId || !record.picklistId ||  !record.itemId || (!record.sizeId && !record.jobItem) 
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
    const material = this.getPicklistById(event.value); 
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemColor', material.color);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'materialIcon', material.icon);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemId', material.systemId);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemName', material.systemName);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'picklistId', material.picklistId);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'jobItem', material.jobItem);
    setValueMethod(material.picklistId);

    // set the selected picklist
    this.picklistService.selectTakeoffPicklist(material.picklistId);
  }

  takeoffItemChanged(event, ekp, setValueMethod) {
    if (event.fittingEntryId) {
      const itemType = event.type;
      this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'type', itemType);
      this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'fittingEntryId', event.fittingEntryId);
      if (event.fittingEntryId.startsWith("cust_")) {
        this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'customItem', true);
      }
      else {
        this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'customItem', false);
      }
      setValueMethod(event.fittingEntryId);
      this.picklistService.selectTakeoffItem(event.fittingEntryId);
    }
    else {
      this.createCustomItem(event.name, ekp.data.jobItem);
    }
  }

  itemSizeChanged(event, ekp, setValueMethod) {
    if (event.tag) {
      this.customSizeItem = new CustomSizeViewModel();
      this.customSizeItem.size = event.name;
      this.addCustomSizeVisible = true;
    }
    else {
      setValueMethod(event);
      // event.data.isValid = this.isValidRecord(event.data);  there's no data at least when in ticksheet standalone mode
      this.picklistService.selectItemSize(event, ekp.row.rowIndex);

    }
    // if this is a custom size need to ask for price and labor
    // const target = this.takeoffItemSizes.find( x => x === event);
    // if (!target) {
    // }
    // else {
    // }
  }

  onCreateCustomSize(customSize: CustomSizeViewModel) {
    this.addCustomSizeVisible = false;
    this.picklistService.AddCustomSize(customSize);
  }

  onCancelCustomSize(e) {
    this.addCustomSizeVisible = false;
  }

  private getPicklistById(id) {
    for (const picklist of this.systems) {
      if (picklist.picklistId === id) {
        return picklist;
      }
    }
  }

  getItemById(id: string): TakeoffPartView {
    const target = this.items.find(x => x.fittingEntryId === id);
    return target;
  }

  onCreateNewItem(item: CreateCustomItemModel) {
    this.createItemVisible = false;
    this.picklistService.createNewItem(item);
  }

  onCreateJobItem(item: CreateJobItemModel) {
    this.createJobItemVisible = false;
    this.picklistService.createNewJobItem(item);
  }

  onCancelJobItem() {
    this.createJobItemVisible = false;
  }

  onAddBDItem(fittingEntryId: string) {
    this.picklistService.createNewBDItem(fittingEntryId);
  }

  onCancelNewItem() {
    this.createItemVisible = false;
  }

  addTag(name) {
    return { name: name, tag: true };
  }

  addTagSize(name) {
    return {name: name, tag: true};
  }


  onCreateNewSize(e, search) {
    if (search) {
      this.picklistService.AddCustomSize(search);
    }
  }

  onSearchItemProvided(searchItemName) {
   this.createItemName = searchItemName;
  }

  searchCancelItem(e) {
    this.searchVisible = false;

  }

  searchCreateNewItem(e) {
    this.searchVisible = false;
    this.createItem = new NewItemViewModel();
    this.createItem.itemName = this.createItemName;
   this.ticksheetService.searchItemProvided(this.createItemName);
    this.createItemVisible = true;
  }

  ngOnDestroy() {
    this.picklistService.unloadPricing();
    this.alive = false;
  }

}
