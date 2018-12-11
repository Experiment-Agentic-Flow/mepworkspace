import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  HostListener,
  Input,
  OnChanges,
  OnDestroy
} from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { DomSanitizer } from '@angular/platform-browser';
import { ToolsService, HELP_MESSAGE, COMMAND, EstimatesFacade, AUDIT_DATA_TYPE, ConfigureFacade, TicksheetService, TakeoffViewModel, TakeoffPartView } from '@hcworkspace/persist';
import { FlatConfigView } from '@hcworkspace/persist';
import { ToastService } from '@hcworkspace/toast';



@Component({
  selector: 'mep-takeoff-ticksheet',
  templateUrl: './takeoff-ticksheet.component.html',
  styleUrls: ['./takeoff-ticksheet.component.css']
})
export class TakeoffTicksheetComponent implements OnInit, OnChanges, OnDestroy {
  @Input() enableOST = false;
  @Input() activeDrawing: any;
  @Input() activeAuditTrail: any;
  @Output() takeoffTicksheetEvent = new EventEmitter();
  // @Output() takeoffTicksheetDataEvent = new EventEmitter();
  // todo type these anys after basic logic working
  // might have been more practical to type them first but oh well...
  items: TakeoffPartView[];
  systems: FlatConfigView[];
  systems2: any;
  auditTrail: any;
  sizes: any;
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
  allConfigureFlat$ = this.configureFacade.allConfigureFlat$;
  systemMaterialParts$ = this.configureFacade.allSystemMaterialParts$;
  sizes$ = this.configureFacade.allItemSizes$;


  @ViewChild('ticksheetGridView') tickSheetDataGrid;
  private alive = true;
  @ViewChild('tbQuantity') tbQuantity;

  constructor(
    private tickSheetService: TicksheetService,
    private estimatesService: EstimatesFacade,
    public sanitizer: DomSanitizer,
    private toolsService: ToolsService,
    private configureFacade: ConfigureFacade,
    private toastService: ToastService

  ) {
    // this.sizes = tickSheetService.getMockSizes();
  }

  decodeAuditTrail(objects) {
    const auditTrail = [];
    for (const obj of objects) {
      if (obj.auditType === AUDIT_DATA_TYPE.auditTrail) {
        const row = JSON.parse(atob(obj.primaryPayload));
        auditTrail.push(row);
      }
    }
    return auditTrail;
  }

  ngOnInit() {
    //devnote: these are our flattened systems for the ticksheet
    this.loadConfiguredSystems();
    this.onloadConfiguredSystems();
    this.loadTicksheet();
    this.loadSystemMaterialParts();
    this.onloadSystemMaterialParts();
  }

  ngOnChanges() {
    this.loadTicksheet();
  }

  //TODO work in progress
  loadConfiguredSystems() {
    this.selectedEstimates$.pipe(takeWhile(() => this.alive)).subscribe(estimate => {
      if (estimate) {
        this.configureFacade.loadAllFlat(estimate.id);
      }
    });
  }

  loadSystemMaterialParts() {
    this.configureFacade.selectedSystemMaterial$.pipe( takeWhile( () => this.alive)  ).subscribe( id => {
      if (id) {
        this.configureFacade.loadSystemMaterialParts(id);
      }
    })
  }

  onloadConfiguredSystems(){
    //devnote: example of tuple, also used in license>customer.component
    this.configureFacade.loadedFlat$.pipe(takeWhile(() => this.alive), withLatestFrom(this.configureFacade.allConfigureFlat$))
    .subscribe(([isLoadedFlat, allConfigureFlat]) => {
        if (isLoadedFlat) {

          this.systems = allConfigureFlat;
                this.groupedSystems = new DataSource({
                  store: this.systems,
                  group: 'systemName'
                });
                this.toastService.success('Ticksheet systems loaded');
        }
    });
  }

  onloadSystemMaterialParts() {
    this.configureFacade.loadedSystemMaterialParts$.pipe(takeWhile( () => this.alive), withLatestFrom(this.configureFacade.allSystemMaterialParts$))
    .subscribe( ([isLoaded, parts]) => {
      if (isLoaded) {
        this.items = parts;
      }
    })
  }

  loadTicksheet() {
    //console.log(this.activeAuditTrail);
    // this.takeoffFacade.loadAll(drawing.id);
    // this.takeoffFacade.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.takeoffFacade.allTakeoff$))
    //   .subscribe(([isLoaded, allTakeoffData]) => {
    //     if (isLoaded) {
    //       this.activeAnnotations = this.decodeTakeoffData(allTakeoffData);
    //       this.activeDrawing = drawing;
    //     }
    //   });

    // if (this.activeDrawing && this.activeDrawing.id) {
    //   this.tickSheetService.getAuditTrailByDrawingId(this.activeDrawing.id)
    //     .subscribe(result => {
    //       this.auditTrail = this.decodeAuditTrail(result);
    //     });
    // }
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
  }

  setDrawMode(drawMode) {
    this.drawMode = drawMode;
    if(!drawMode){
      this.tickSheetDataGrid.instance.focus(this.tickSheetDataGrid.instance.getCellElement(this.editIndex, 3));
      window.setTimeout(()=> {
        this.tbQuantity.instance.focus();
    }, 200);

    }
  }

  onInitNewRow(event) {
    event.data.takeoffId = this.toolsService.newGuid();
    event.data.id = this.toolsService.newGuid();
    event.data.quantity = 0;
    this.addRowInit = true;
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
      const command = this.toolsService.buildAddTakeoffCommand(data.data);
      data.data.takeoffId = command.commandArgs.takeoffId;

      this.saveData();
      this.takeoffTicksheetEvent.emit({
        command: command,
        message: HELP_MESSAGE.addTakeoffText
      });
    }
  }

  rowClicked(event) {
    this.isGridClicked = this.isEditing = true;
    event.component.editRow(event.rowIndex);
  }

  saveData() {
    this.tickSheetDataGrid.instance.saveEditData();
    this.isEditing = false;
  }

  deleteRow(row) {
    if (row.data.takeoffId) {
      const command = this.toolsService.buildSimpleCommand(COMMAND.deleteByTakeoffId, row.data.takeoffId);
      this.takeoffTicksheetEvent.emit({ command: command, message: null });
    }

    this.tickSheetDataGrid.instance.deleteRow(row.rowIndex);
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
    record.type = this.getItemTypeById(record.itemId);
    record.itemName = item.longDescription;

    //do more with the new record, send command to canvas to update properties
    //call out to db
    // this.saveRecord(record);
  }

  saveRecord(newRecord) {
    if (newRecord.id) {
      const updateItem = this.activeAuditTrail.find(
        this.findIndexToUpdate,
        newRecord.id
      );

      const index = this.activeAuditTrail.indexOf(updateItem);
      if (index > 0) this.activeAuditTrail[index] = newRecord;

      // this.tickSheetService.saveAuditTrail(this.createAuditSaveObject(this.activeDrawing.id, newRecord)).subscribe(result => {
      //   console.log(result);
      // });

      // this.takeoffTicksheetDataEvent.emit(newRecord);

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

  // devnote: this won't / can't be called any more as the editor are no longer 'grid' editors like lookup. they're select boxes
  // and those don't fire this event.  it's for native grid editors only
  // onEditorPreparing(e) {
  //   // e.row.data.isValid  = this.tickSheetDataGrid.instance.getController("validating").validate(true);

  //   if (e.parentType === 'dataRow' && e.dataField === 'itemId') {
  //     e.editorOptions.disabled = e.row.data && e.row.data.materialId === undefined;
  //   }

  //   if (e.parentType === 'dataRow' && e.dataField === 'sizeId') {
  //     e.editorOptions.disabled = (e.row.data && e.row.data.itemId === undefined) || e.row.data.itemId === null;

  //     // if (!e.row.data.fittingEntryId)  {
  //     //   e.row.data.type = this.getItemTypeById(e.row.data.fittingEntryId);
  //     // }

  //     if (e.row.data.itemId !== undefined && e.row.data.itemId !== null) {
  //       e.row.data.type = this.getItemTypeById(e.row.data.itemId);
  //     }
  //   }

  //   // if(e.parentType === 'dataRow' && e.dataField === 'dirty') {
  //   //   let isValid  = this.tickSheetDataGrid.instance.getController("validating").validate(true);
  //   // }

  // }

  onCellPrepared(event) {
    if (event.data) {
      event.data.isValid = this.isValidRecord(event.data);
    }
  }

  onSizeValueChanged(event) {
    event.data.isValid = this.isValidRecord(event.data);
  }

  isValidRecord(record) {
    if (record) {
      console.log('size id: ' + record.sizeId);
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
    const material = this.getMaterialById(event.value);

    //item.data.materialId = event.value;
    // this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'materialId', event.value);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemColor', material.color);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'materialIcon', material.icon);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemId', material.systemId);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'systemName', material.systemName);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'styleId', material.styleId);
    this.tickSheetDataGrid.instance.cellValue(item.rowIndex, 'materialJointId', material.materialJointId);
    // item.data.systemColor = material.color;
    //  item.data.materialIcon = material.icon;
    // item.data.systemId = material.systemId;
    // item.data.systemName = material.systemName;
    // item.data.styleId = material.styleId;

    //item.itemId = null;

    setValueMethod(event.value);
    console.log(event);

    this.configureFacade.selectSystemMaterial(event.value);
  }

  takeoffItemChanged(event, ekp, setValueMethod) {
    const itemType = this.getItemTypeById(event.value);
    this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'type', itemType);
    this.tickSheetDataGrid.instance.cellValue(ekp.rowIndex, 'fittingEntryId', event.value);
    setValueMethod(event.value);
    this.configureFacade.selectTakeoffItem(event.value);
  }

  itemSizeChanged(event, ekp, setValueMethod) {
    setValueMethod(event.value);
    event.data.isValid = this.isValidRecord(event.data);
  }

  private getMaterialById(id) {
    for (const mat of this.systems) {
      if (mat.materialJointId === id) {
        return mat;
      }
    }
  }

  private getItemTypeById(itemId) {
    const item : TakeoffPartView = this.getItemById(itemId);
    return item.type;
  }

  private getItemById(id: string) : TakeoffPartView {
    const target = this.items.find(x => x.fittingEntryId === id);
    return target;
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
