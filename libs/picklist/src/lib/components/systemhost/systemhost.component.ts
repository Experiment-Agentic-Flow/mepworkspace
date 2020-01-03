import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { SystemSetupViewModel, PickListSetupViewModel, ContextSetting } from '@hcworkspace/persist';
import { custom } from 'devextreme/ui/dialog';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit {
  @Input() beforeSavingSystem: (systemName: string, id: string) => boolean;
  @Input() nextAvailableColor: () => string;
  @Input() tenantPicklistsForEstimate: PickListSetupViewModel[];
  @Output() cancelSystemEdit: EventEmitter<any> = new EventEmitter();
  @Output() saveSystem: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  @Output() removeSystemPicklist: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  @Output() removePicklistSelected: EventEmitter<any> = new EventEmitter();
  @Output() deleteNewSystemForEstimate: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  systemSetupViewModel: SystemSetupViewModel;
  translationSystems: { removeSystemTitle: any; removeSystemQuestion: any; };
  systemNameTextBox;
  saved = false;
  systemSelected = false;
  trackPicklistSelects: PickListSetupViewModel[];

  constructor(private route: ActivatedRoute, public sanitizer: DomSanitizer, private translocoService: TranslocoService) {
    //devnote: neeeded so devextreme callback method can see the component properties
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);

    this.systemSetupViewModel = {
      id: null,
      context: ContextSetting.Estimate,
      estimateId: null,
      name: null,
      color: '',
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false,
      jobItem: false,
      measurementSystem: null,
      originalSeedSystemId: null,
      discriminator: null
    }
    this.translationSystems = translocoService.translateObject('systems');
  }

  ngOnInit() {
    this.trackPicklistSelects = new Array<PickListSetupViewModel>();
  }

  onCancel() {
    this.cancelSystemEdit.emit(null);
  }

  onSystemSelected(system: SystemSetupViewModel) {
    if (!system.color) {
      system.color = this.nextAvailableColor();
    }
    //assigning to systemSetupViewModel to use in the onFormSubmit method,
    //note: with custom/user entered systems, system will come from systemselector component onFormSubmit
    this.systemSetupViewModel = system;
    this.systemSelected = true;
    this.saved = false;
  }

  onColorChange(color: string) {
    this.systemSetupViewModel.color = color;
  }

  addMaterial() {
    if (this.systemSetupViewModel.pickLists === null) {
      this.systemSetupViewModel.pickLists = new Array<PickListSetupViewModel>();
    }

    this.systemSetupViewModel.pickLists.push({
      id: '',
      context: ContextSetting.Estimate,
      name: null,
      used: false,
      imageBase64: null,//doesn't apply to the dummy row we're adding
      estimateId: this.systemSetupViewModel.estimateId,//will be null per new system
      tid: null,
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: this.systemSetupViewModel.discriminator
    });
  }

  materialsCount(): number {
    if (!this.systemSetupViewModel.pickLists) {
      this.systemSetupViewModel.pickLists = new Array<PickListSetupViewModel>();
    }
    return this.systemSetupViewModel.pickLists.length;
  }

  onRemovePicklistSelected(e, index) {
    this.systemSetupViewModel.pickLists.splice(index, 1);
    this.trackPicklistSelects.splice(index, 1);
  }

  removeSystemNew() {
    const result = custom({
      title: this.translationSystems.removeSystemTitle,
      message: this.translationSystems.removeSystemQuestion,
      buttons: [{
        text: this.translocoService.translate("cancel"),
        onClick: (e) => {
          return false;
        }
      }, {
        text: this.translocoService.translate("remove"),
        elementAttr: { class: 'modal-delete-button' },
        onClick: (e) => {
          return true;
        }
      }],
      showTitle: true
    }).show();

    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.cancelSystemEdit.emit(null);
      }
    });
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

  validateCallBackSystemNotTaken(e) {
    if (!this.systemSetupViewModel.id) {
      this.systemSetupViewModel.id = Guid.create().toString();
    }

    const result = this.beforeSavingSystem(e.value, this.systemSetupViewModel.id);
    e.isValid = result;
    return e.isValid;
  }

  onCreateNewSystem(e) {
    if (this.systemSetupViewModel.jobItem) {
      this.systemSetupViewModel.pickLists.forEach(x =>
        x.jobItem = true
      );
    }

    this.saved = true;
  }

  onSaveSystem(e) {
    const systemNameValidator = e.validationGroup.validate();

    if (systemNameValidator.isValid) {
      if (this.systemSetupViewModel.jobItem) {
        this.systemSetupViewModel.pickLists.forEach(x =>
          x.jobItem = true
        );
      }

      if (!this.systemSetupViewModel.jobItem) {
        this.systemSetupViewModel.pickLists = this.trackPicklistSelects;
      }

      this.saveSystem.emit(this.systemSetupViewModel);
      this.trackPicklistSelects = new Array<PickListSetupViewModel>();
    }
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
}