
import { SystemSetupViewModel, PickListSetupViewModel, ContextSetting } from '@hcworkspace/persist';
import { Component, Input, EventEmitter, Output, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { confirm } from 'devextreme/ui/dialog';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-system-update',
  templateUrl: './system-update.component.html',
  styleUrls: ['./system-update.component.scss']
})
export class SystemUpdateComponent implements OnInit {
  @Input() isUpdate: boolean;
  @Input() systemForEstimate: SystemSetupViewModel;
  @Input() tenantPicklistsForEstimate: Observable<PickListSetupViewModel[]>;
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  //@Input() onBeforeSavingPicklist: (picklistId: string) => boolean;
  @Output() saveChanges: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<any> = new EventEmitter();
  @Output() deleteSystem: EventEmitter<string> = new EventEmitter();
  isHovering: boolean;
  systemUsed = false;
  isUpdatingSystem = false;
  trackPicklistSelects: PickListSetupViewModel[];

  constructor(public sanitizer: DomSanitizer) {
    //devnote: neeeded so devextreme callback method can see the component properties  
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.isPicklistNameValid = this.isPicklistNameValid.bind(this);
    this.isHovering = false;
    this.onFormSubmit = this.onFormSubmit.bind(this);
  }

  ngOnInit() {
    this.trackPicklistSelects = new Array<PickListSetupViewModel>();
    //temporary until we get the real images
    this.systemForEstimate.pickLists.forEach(x => {
      x.imageBase64 = '../assets/images/navy.svg';//'../assets/images/material_icon_abs.png';
    });

    //const systemForEstimateVar = this.systemForEstimate;

    this.determineSystemUsed();
    // deep copy
    //this.configuredSystemCopy = JSON.parse(JSON.stringify(this.configuredSystem));
    this.getPicklistsForTenant();
  }

  getPicklistsForTenant() {


  }
  determineSystemUsed() {
    // if any of the materials are used then the system is used
    const found = this.systemForEstimate.pickLists.find(x => x.used);
    if (found !== undefined) {
      this.systemUsed = true;
    }
  }

  onPicklistSelectedChanged(e: PickListSetupViewModel, index) {
    const picklistRec = this.trackPicklistSelects[index];
    if (picklistRec) {
      this.trackPicklistSelects[index] = e;
    }
    else { this.trackPicklistSelects.push(e); }

  }

  onRemovePicklistSelectedNonJobItem(e, index) {

    this.systemForEstimate.pickLists.splice(index, 1);
    this.saveChanges.emit(this.systemForEstimate);
  }


  onFormSubmit(e) {

    if (this.systemForEstimate.jobItem) {
      this.systemForEstimate.pickLists.forEach(x =>
        x.jobItem = true
      );
    }

    if (!this.systemForEstimate.jobItem) {
      this.systemForEstimate.pickLists = this.trackPicklistSelects;
    }

    this.saveChanges.emit(this.systemForEstimate);
    this.trackPicklistSelects = new Array<PickListSetupViewModel>();
  }

  onCancel(e) {
    e.event.stopPropagation();
    this.isHovering = true;
    //  original values were getting lost on successive edits
    //  this.configuredSystem = this.configuredSystemCopy;
    this.cancelUpdate.emit(null);
    this.trackPicklistSelects = new Array<PickListSetupViewModel>();
  }

  addPicklist() {
    //dev note...the values would be gathered through a form in a popup
    this.systemForEstimate.pickLists.push({
      id: null,
      context: ContextSetting.Estimate,
      name: null,
      used: false,
      imageBase64: null, //'../assets/images/navy.svg',//doesn't apply to the dummy row we're adding /assets/images
      estimateId: this.systemForEstimate.estimateId,
      createdDate: null,
      modifiedDate: null,
      jobItem: false
    });
  }


  onColorChange(color: string) {
    this.systemForEstimate.color = color;
  }

  onRemovePicklistSelected(index) {
    this.systemForEstimate.pickLists.splice(index, 1);
    this.saveChanges.emit(this.systemForEstimate);
  }


  removeSystemForEstimate() {
    const result = confirm('Are you sure you want to delete this system?', 'Delete System');
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.deleteSystem.emit(this.systemForEstimate.id);
      }
    });
  }

  validateCallBackSystemNotTaken(e) {
    const result = this.onBeforeSavingSystem(e.value, this.systemForEstimate.id);
    e.isValid = result;
    return e.isValid;
  }

  isValidPicklist = (picklistId: string) => {
    return this.isPicklistNameValid(picklistId);
  }

  isPicklistNameValid(picklistId: string): boolean {

    // let isValid: boolean;
    //const picklistRec = this.systemForEstimate.pickLists.find(p => p.id === picklistId);
    // const picklistRecords = this.systemForEstimate.pickLists.find(p => p.name === picklistRec.name);
    // const picklistCollection: PickListSetupViewModel[] = new Array<PickListSetupViewModel>();
    // picklistCollection.push(picklistRecords);
    //picklistRec ? isValid = false : isValid = true;
    //return isValid;


    const picklistRecsCollection: PickListSetupViewModel[] = new Array<PickListSetupViewModel>();
    this.trackPicklistSelects.forEach(x => {
      if (x.id === picklistId) {
        picklistRecsCollection.push(x);
      }
    })

    if (picklistRecsCollection.length > 1) {
      return false;
    }
    else {
      return true;
    }

  }

}
