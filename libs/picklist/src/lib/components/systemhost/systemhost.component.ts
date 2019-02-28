import { EnvironmentEnum } from '@hcworkspace/persist';
import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { SystemSetupViewModel, PickListSetupViewModel } from '@hcworkspace/persist';
import { confirm } from 'devextreme/ui/dialog';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit {
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  @Input() tenantPicklistsForEstimate: Observable<PickListSetupViewModel[]>;
  @Output() cancelSystemEdit: EventEmitter<any> = new EventEmitter();
  @Output() saveSystem: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  @Output() removePicklistSelected: EventEmitter<any> = new EventEmitter();
  systemSetupViewModel: SystemSetupViewModel;
  systemSetupViewModels: SystemSetupViewModel[];
  systemSelected = false;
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
      update: false,
      jobItem:false
    }
  }

  ngOnInit() {
    this.systemSetupViewModels = this.route.snapshot.data['systemsetuptenant'];
  }

  onCancel() {
    this.cancelSystemEdit.emit(null);
  }

  onSystemSelected(system: SystemSetupViewModel) {
    //assigning to systemSetupViewModel to use in the onFormSubmit method, 
    //note: with custom/user entered systems, system will come from systemselector component onFormSubmit
    this.systemSetupViewModel = system; 
    this.systemSelected = true;
  }


  onColorChange(color: string) {
    this.systemSetupViewModel.color = color;
  }

  addPicklist() {
    this.systemSetupViewModel.pickLists.push({ id: '',
        context: null,
        name: null,
        used: false,
        imageBase64: null,//doesn't apply to the dummy row we're adding
        estimateId: null,
        createdDate: null,
        modifiedDate: null,
       jobItem: false});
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
  const result = this.onBeforeSavingSystem(e.value, this.systemSetupViewModel.id);
  e.isValid = result;
  return e.isValid;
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
