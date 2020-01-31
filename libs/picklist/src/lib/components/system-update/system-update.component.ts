import { SystemSetupViewModel, PickListSetupViewModel, ContextSetting } from '@hcworkspace/persist';
import { Component, Input, EventEmitter, Output, OnInit, AfterContentChecked } from '@angular/core';
import { custom } from 'devextreme/ui/dialog';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-system-update',
  templateUrl: './system-update.component.html',
  styleUrls: ['./system-update.component.scss']
})
export class SystemUpdateComponent implements OnInit, AfterContentChecked {
  @Input() isUpdate: boolean;
  @Input() systemForEstimate: SystemSetupViewModel;
  @Input() tenantPicklistsForEstimate: PickListSetupViewModel[];
  @Input() beforeSavingSystem: (systemName: string, id: string) => boolean;
  @Input() anySystemUpdating: boolean;
  @Output() saveChanges: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<any> = new EventEmitter();
  @Output() deleteSystem: EventEmitter<string> = new EventEmitter();
  @Output() moveScheduleItems: EventEmitter<SystemSetupViewModel> = new EventEmitter(); // Emit model we are adding schedule items to

  isHovering: boolean;
  scrolledRemoveBtn = false;
  systemUsed = false;
  trackPicklistSelects: PickListSetupViewModel[];

  selectedScheduleItems$: Observable<string[]>;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade) {
    //devnote: neeeded so devextreme callback method can see the component properties
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.isPicklistNameValid = this.isPicklistNameValid.bind(this);
    this.isHovering = false;

    this.selectedScheduleItems$ = scheduleItemsFacade.SelectedScheduleItems$;
  }

  ngOnInit() {
    this.trackPicklistSelects = new Array<PickListSetupViewModel>();
    this.determineSystemUsed();
  }

  ngAfterContentChecked() {
    if (this.isUpdate && !this.scrolledRemoveBtn) {
      const removeButton = document.getElementById('btnRemoveSystemTop');
      if (removeButton) {
        this.scrolledRemoveBtn = true;
        removeButton.scrollIntoView({ behavior: "smooth", block: 'center' });
      }
    }
  }

  determineSystemUsed() {
    // if any of the materials are used then the system is used
    const found = this.systemForEstimate.pickLists.find(x => x.used);
    if (found !== undefined) {
      this.systemUsed = true;
    }
  }

  onPicklistSelectedChanged(e: PickListSetupViewModel, item: PickListSetupViewModel, index) {
    const picklistRec = this.trackPicklistSelects[index];
    if (picklistRec) {
      this.trackPicklistSelects[index] = e;
    }
    else {
      this.trackPicklistSelects.push(e);
    }
  }

  onRemovePicklistSelected(e, index) {
    this.systemForEstimate.pickLists.splice(index, 1);
    this.trackPicklistSelects.splice(index, 1);
  }

  onSaveSystem(e) {
    this.scrolledRemoveBtn = false;

    const systemNameValidator = e.validationGroup.validate();

    if (systemNameValidator.isValid) {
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
  }

  onCancel(e) {
    e.stopPropagation();
    this.isHovering = true;
    this.scrolledRemoveBtn = false;

    //  original values were getting lost on successive edits
    //  this.configuredSystem = this.configuredSystemCopy;
    this.cancelUpdate.emit(null);
    this.trackPicklistSelects = new Array<PickListSetupViewModel>();
  }

  addMaterial(event) {
    //dev note...the values would be gathered through a form in a popup
    this.systemForEstimate.pickLists.push({
      id: null,
      context: ContextSetting.Estimate,
      name: null,
      used: false,
      imageBase64: null, //deprecated
      estimateId: this.systemForEstimate.estimateId,
      tid: null,
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: this.systemForEstimate.discriminator
    });
    return false;
  }

  onColorChange(color: string) {
    this.systemForEstimate.color = color;
  }

  removeSystemForEstimate() {
    const result = custom({
      title: "Remove System",
      message: "Are you sure you want to remove this system?",
      buttons: [{
        text: "Cancel",
        onClick: (e) => {
          return false;
        }
      }, {
        text: "Remove",
        elementAttr: { class: 'modal-delete-button' },
        onClick: (e) => {
          return true;
        }
      }],
      showTitle: true
    }).show();

    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.deleteSystem.emit(this.systemForEstimate.id);
      }
    });
  }

  validateCallBackSystemNotTaken(e) {
    const result = this.beforeSavingSystem(e.value, this.systemForEstimate.id);
    e.isValid = result;
    return e.isValid;
  }

  isValidPicklist = (picklistId: string) => {
    return this.isPicklistNameValid(picklistId);
  }

  isPicklistNameValid(picklistId: string): boolean {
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

  materialsCount(): number {
    return this.systemForEstimate.pickLists.length;
  }

  moveSelectedScheduleItems(event) {
    console.log("Move items");
    if(event instanceof MouseEvent) { // comes from click
      event.stopPropagation();
    }
    else { // Comes from drag drop
    }

    this.moveScheduleItems.emit(this.systemForEstimate);
  }
}