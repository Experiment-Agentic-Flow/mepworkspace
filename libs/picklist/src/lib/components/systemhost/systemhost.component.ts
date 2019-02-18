import { EnvironmentEnum, SystemViewModel } from '@hcworkspace/persist';
import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { System, SystemSetupViewModel, PickListSetupViewModel } from '@hcworkspace/persist';
import { confirm } from 'devextreme/ui/dialog';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit {
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  @Output() cancelSystemEdit: EventEmitter<any> = new EventEmitter();
  // @Output() saveConfiguredMaterial: EventEmitter<ConfigureMaterialView> = new EventEmitter();
  @Output() saveSystem: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  @Output() removePicklistSelected: EventEmitter<any> = new EventEmitter();
  systemSetupViewModel: SystemSetupViewModel;
  systemSetupViewModels: SystemSetupViewModel[];
  systemSelected = false;

  // materialInstall: MaterialViewModel[];
  context: string = EnvironmentEnum.estimate;
  constructor(private route: ActivatedRoute, public sanitizer: DomSanitizer) {
    //devnote: neeeded so devextreme callback method can see the component properties  
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);

    this.systemSetupViewModel = {
      id: null,
      context: null,
      publish: false,
      estimateId: null,
      name: null,
      color: null,
      uom: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false
    }
  }

  ngOnInit() {
    this.systemSetupViewModels = this.route.snapshot.data['systemsetuptenant'];

  }

  onCancel() {
    this.cancelSystemEdit.emit(null);
  }

  onSystemSelected(system: SystemViewModel) {
    //this.systemSetupViewModel.id = system.id;//this is the TENANT id, no longer doing this per new system column called originalseedsystemid
    this.systemSetupViewModel.name = system.name;
    this.systemSetupViewModel.color = "#ff0000";//a default color
    this.systemSetupViewModel.context = this.context;
    this.systemSetupViewModel.uom = system.uom;
    this.systemSetupViewModel.publish = false;
    this.systemSetupViewModel.delete = false;
    this.systemSetupViewModel.update = false;
    if (system.id) {
      const target = this.systemSetupViewModels.find(x => x.id === system.id);
      if (target) {
        this.systemSetupViewModel.color = system.color;
        this.systemSetupViewModel.pickLists = target.pickLists;
      }
    }
    this.systemSelected = true;
  }


  onColorChange(color: string) {
    this.systemSetupViewModel.color = color;
  }

  addPicklist() {
    this.systemSetupViewModel.pickLists.push({
      id: null,
      context: null,
      name: null,
      used: false,
      imageBase64: null,
      estimateId: null,
      createdDate: null,
      modifiedDate: null
    })
  }

  removeSystem() {
    const result = confirm('Are you sure you want to delete this system?', 'Delete System');
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.cancelSystemEdit.emit(null);
      }
    });
  }

  validateCallBackSystemNotTaken(e) {
    //  const result = this.onBeforeSavingSystem(e.value, this.configuredMaterialSystem.id);
    // e.isValid = result;
    // return e.isValid;
    return true;
  }

  removePicklist(index) {
    this.systemSetupViewModel.pickLists.splice(index, 1);
    //to do...follow this up to the smart container
    this.removePicklistSelected.emit();
  }

  onFormSubmit(e) {
    this.saveSystem.emit(this.systemSetupViewModel);
  }
}
