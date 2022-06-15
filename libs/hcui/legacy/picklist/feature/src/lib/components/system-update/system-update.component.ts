import { Component, Input, EventEmitter, Output, OnInit, AfterContentChecked } from '@angular/core';
import { custom } from 'devextreme/ui/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { SystemSetupViewModel, PickListSetupViewModel, ContextSetting } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';

@Component({
  selector: 'mep-system-update',
  templateUrl: './system-update.component.html',
  styleUrls: ['./system-update.component.scss'],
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

  isHovering: boolean;
  scrolledRemoveBtn = false;
  systemUsed = false;
  trackPicklistSelects: PickListSetupViewModel[];
  initialModel: SystemSetupViewModel;
  numAdded = 0;
  invalidValidationGroup = null;
  isCancelInProgress = false; // ensure save button not available until cancel operation completes

  // Reused filtered list (by job item)
  get itemLists(): PickListSetupViewModel[] {
    return this.systemForEstimate.pickLists.filter((x) => !x.jobItem);
  }

  constructor(private translation: TranslocoService) {
    //devnote: neeeded so devextreme callback method can see the component properties
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.isPicklistNameValid = this.isPicklistNameValid.bind(this);
    this.isHovering = false;
  }

  dialogFns: DialogFnsType = { alert, custom };

  ngOnInit() {
    this.trackPicklistSelects = new Array<PickListSetupViewModel>(...this.systemForEstimate.pickLists);
    this.determineSystemUsed();
    this.initialModel = this.systemForEstimate;
  }

  ngAfterContentChecked() {
    if (this.isUpdate && !this.scrolledRemoveBtn) {
      const removeButton = document.getElementById('btnRemoveSystemTop');
      if (removeButton) {
        this.scrolledRemoveBtn = true;
        removeButton.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }

  determineSystemUsed() {
    // if any of the materials are used then the system is used
    const found = this.systemForEstimate.pickLists.find((x) => x.used);
    if (found !== undefined) {
      this.systemUsed = true;
    }
  }

  onPicklistSelectedChanged(newPicklist: PickListSetupViewModel, oldPicklist: PickListSetupViewModel, index) {
    const picklistRec = this.trackPicklistSelects[index];
    if (picklistRec) {
      this.trackPicklistSelects[index] = newPicklist;
    } else {
      this.trackPicklistSelects.push(newPicklist);
    }

    if (this.invalidValidationGroup != null) {
      this.invalidValidationGroup.validate();
    }
  }

  onRemovePicklistSelected(id, index) {
    //const idIndex = this.systemForEstimate.pickLists.findIndex(x => x.tid == id);

    this.systemForEstimate.pickLists.splice(index, 1);

    this.trackPicklistSelects.splice(index, 1);
  }

  onSaveSystem(e) {
    this.scrolledRemoveBtn = false;

    const systemNameValidator = e.validationGroup.validate();

    if (systemNameValidator.isValid) {
      this.invalidValidationGroup = null;
      this.systemForEstimate.pickLists = this.trackPicklistSelects;

      this.saveChanges.emit(this.systemForEstimate);
      this.trackPicklistSelects = new Array<PickListSetupViewModel>(...this.systemForEstimate.pickLists);
    } else {
      this.invalidValidationGroup = e.validationGroup;
    }
  }

  onCancel(e) {
    e.stopPropagation();
    this.isHovering = true;
    this.scrolledRemoveBtn = false;
    this.systemForEstimate = this.initialModel;
    this.isCancelInProgress = true;

    //  original values were getting lost on successive edits
    //  this.configuredSystem = this.configuredSystemCopy;
    this.cancelUpdate.emit(this.synchronizeTrackPicklists);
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
      tid: 'new-system-added' + this.numAdded,
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: this.systemForEstimate.discriminator,
    });
    this.numAdded += 1;
    return false;
  }

  onColorChange(color: string) {
    this.systemForEstimate.color = color;
  }

  removeSystemForEstimate() {
    const result = this.dialogFns
      .custom({
        title: this.translation.translate('systems.removeSystemTitle'),
        messageHtml: this.translation.translate('systems.removeSystemQuestion'),
        buttons: [
          {
            text: this.translation.translate('cancel'),
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translation.translate('remove'),
            elementAttr: { class: 'modal-delete-button' },
            onClick: () => {
              return true;
            },
          },
        ],
        showTitle: true,
      })
      .show();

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
  };

  isPicklistNameValid(picklistId: string): boolean {
    const picklistRecsCollection: PickListSetupViewModel[] = new Array<PickListSetupViewModel>();
    this.trackPicklistSelects.forEach((x) => {
      if (x.tid === picklistId) {
        picklistRecsCollection.push(x);
      }
    });

    if (picklistRecsCollection.length > 1) {
      return false;
    } else {
      return true;
    }
  }

  // Callback to use after things like onCancel retreives system/picklist values
  synchronizeTrackPicklists = (isCancelInProgress) => {
    this.trackPicklistSelects = new Array<PickListSetupViewModel>(...this.systemForEstimate.pickLists);
    if (isCancelInProgress === false) {
      this.isCancelInProgress = isCancelInProgress;
    }
  };
}
