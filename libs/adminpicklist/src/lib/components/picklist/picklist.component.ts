import { AddPartModel } from './../../model/addPart.model';
import { Component, OnInit, Input, EventEmitter, Output, ViewChild } from '@angular/core';
import { SystemViewModel, PickListViewModel, ManufacturerViewModel, ContextSetting, MeasurementSystem } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';
import { ToastService } from '@hcworkspace/utils-common';


class SystemData implements SystemViewModel {
  id: string;
  context: ContextSetting;
  estimateId: string;
  name: string;
  color: string;
  measurementSystem: MeasurementSystem;
  createdDate: string | Date;
  modifiedDate: string | Date;
  delete: boolean;
  jobItem: boolean;
  originalSeedSystemId: string;
}

@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss']
})
export class PicklistComponent implements OnInit {
  @Input() systems: SystemViewModel[];
  @Input() manufacturers: ManufacturerViewModel[];
  @Input() allpicklists: PickListViewModel[];
  @Input() beforeSavingSystem: (systemName: string, id: string) => boolean;
  @Output() beforeSavingPicklist: EventEmitter<{ picklistName: string, id: string }> = new EventEmitter();
  @Output() beforeSavingPart: EventEmitter<{ fittingEntryIdVal: string, selectedPicklistId: string }> = new EventEmitter();
  @Output() picklistPartShown: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystems: EventEmitter<SystemViewModel[]> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<PickListViewModel[]> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() deleteSystemSelected: EventEmitter<string> = new EventEmitter();
  @Output() editSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() deleteSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() publishPicklists: EventEmitter<any> = new EventEmitter();
  @Output() discardDirtyPicklists: EventEmitter<any> = new EventEmitter();
  @Output() selectedPicklistEmit: EventEmitter<PickListViewModel> = new EventEmitter();
  @ViewChild(DxFormComponent) newSystemForm: DxFormComponent;
  currentColor = "#ffc0cb";

  uoms: string[];

  newSystem: SystemViewModel = {
    id: '',
    estimateId: '',
    context: null,
    name: '',
    color: this.currentColor,
    measurementSystem: null,
    createdDate: null,
    modifiedDate: null,
    delete: false,
    jobItem: false,
    originalSeedSystemId: null
  }

  buttonOptionsCreateNewSystem: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: "btnSaveNewSystem" },
    width: '100px'
  };

  showCreateNewSystem = false;
  isPopupVisible = false;
  picklistUpdateVisible: boolean;
  picklistPartVisible: boolean;
  selectedSytem: SystemViewModel;
  selected: PickListViewModel;
  picklistNameUniqueVal: boolean;
  constructor(private toastService: ToastService) { this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this); }

  ngOnInit() {
    this.picklistUpdateVisible = true;
    this.picklistPartVisible = false;
    this.initUomOptions();
  }

  initUomOptions() {
    const units = Array<string>();
    for (const key in MeasurementSystem) {
      if (MeasurementSystem.hasOwnProperty(key)) {
        units.push(MeasurementSystem[key].toString());
      }
    }
    this.uoms = units;
  }


  onItemRendered(e) {
    e.itemElement.style.border = "solid"
    e.itemElement.style.borderColor = "black"
    e.itemElement.style.marginBottom = "15px"
    e.itemElement.parentElement.style.marginBottom = "15px"
    e.itemElement.parentElement.style.marginTop = "15px"
    return e.itemData;
  }

  onPicklistUpdateVisible(e) {
    this.selectedSytem = e;
    this.picklistUpdateVisible = false;
    this.picklistPartVisible = true;
    this.picklistPartShown.emit(true);
  }

  onCreateSystem() {
    this.isPopupVisible = true;
  }

  onDiscarWIP() {
    //todo: delete the WIP/SEED records and revert back to PUBLISHED/SEED records
    this.discardDirtyPicklists.emit();
  }

  onPublishNUD() {
    if (this.allpicklists.length === 0) {
      this.toastService.error("At least one picklist is required per system.");
      return;
    }

    const systemMissingPickllist = this.allpicklists.find(x => x.systems.length === 0 && (x.context === ContextSetting.Seed || x.context === ContextSetting.Seed_Publish));
    if (systemMissingPickllist) {
      this.toastService.error("At least one picklist is required per system.");
      return;
    }

    //todo: the WIP/SEED will be cloned to PUBLISHED/SEED
    this.publishPicklists.emit();
  }

  onCancel(e) {
    this.newSystemForm.instance.resetValues();
    this.isPopupVisible = false;
  }

  onBackButtonClicked(e) {
    this.picklistPartVisible = false;
    this.picklistUpdateVisible = true;
  }


  onAddNewBDItem(e) {
    this.addNewBDItem.emit(e);
  }

  onSaveSystemWithPicklist(e) {
    this.saveSystemWithPicklist.emit(e);
  }


  onFormSubmit(e) {
    const data: SystemData = new SystemData();
    data.color = this.currentColor;
    data.name = this.newSystem.name;
    data.measurementSystem = this.newSystem.measurementSystem;
    data.context = ContextSetting.Seed;
    data.delete = false;
    data.jobItem = this.newSystem.jobItem;

    this.isPopupVisible = false;
    if (!this.systems) {
      this.systems = new Array<SystemViewModel>();
    }

    this.systems.push(data);
    this.saveSystems.emit(this.systems);
    this.newSystemForm.instance.resetValues();
  }

  onColorChange(e) {
    this.currentColor = e;

  }

  validateCallBackSystemNotTaken(e) {
    const result = this.beforeSavingSystem(e.value, this.newSystem.id);
    e.isValid = result;
    return e.isValid;
  }

  onPicklistNameUniqueEmit(e) //pickListUniqueModel
  {
    this.beforeSavingPicklist.emit(e);
  }

  onBDPartUniqueEmit(e) //partUniqueModel
  {
    this.beforeSavingPart.emit(e);
  }


  onDeleteSystemSelected(e) {
    this.deleteSystemSelected.emit(e);
  }

  onEditSelectedPicklist(e: PickListViewModel) {
    this.editSelectedPicklist.emit(e);
  }

  onDeleteSelectedPicklist(e: PickListViewModel) {
    this.deleteSelectedPicklist.emit(e);
  }

  onSelectedPicklistEmit(e) {
    this.selectedPicklistEmit.emit(e);
  }



}
