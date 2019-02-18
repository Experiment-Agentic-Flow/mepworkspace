import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { SystemViewModel, EnvironmentEnum } from '@hcworkspace/persist';
import { System } from '@hcworkspace/persist';
import { NgSelectComponent } from '@ng-select/ng-select';
import { DxFormComponent } from 'devextreme-angular';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-systemselector',
  templateUrl: './systemselector.component.html',
  styleUrls: ['./systemselector.component.scss']
})
export class SystemselectorComponent implements OnInit {

  @ViewChild(NgSelectComponent) selectBox: NgSelectComponent;
  @ViewChild(DxFormComponent) form: DxFormComponent;

  @Output() systemSelected: EventEmitter<System> = new EventEmitter();
  // systems: System[];
  systems: SystemViewModel[];
  newSystemName: string;
  popupVisible = false;
  newSystem: any;
  uoms: string[] = ['Imperial (feet, inches)', 'Metric (centimeters, meters)'];
  submitButtonOptions: any = {
    text: "Save System",
    type: 'default',
    width: '100%',
    elementAttr: { id: 'btnSave' },
    useSubmitBehavior: true
  }

  constructor(private route: ActivatedRoute) { }

  ngOnInit() {
    this.systems = this.route.snapshot.data['systems'];
    // this.loadSystemMaterials();
    this.selectBox.open();
  }

  // loadSystemMaterials() {
  //   // this.systems = new Array<System>();

  //   //devnote: must be context: TENANT because that's our inventory
  //   //of systems in our list; only when the system is saved does it
  //   //create an ESTIMATE contect record of the chosen system
  //   const systemMaterials = this.materialsService.ConfigureMaterialList;

  //   systemMaterials.forEach(x => {
  //     const sysVar = new System();
  //     sysVar.id = x.id;
  //     sysVar.name = x.systemName;
  //     sysVar.color = x.systemColor;
  //     // this.systems.push(sysVar);
  //   });
  // }

  addTag(name) {
    return { name: name, tag: true };
  }

  onChange(system: any) {
    this.systemSelected.emit(system);
  }

  onSearch(search) {
    this.newSystemName = search;
  }

  //this is when selects a system from the list of NUD supplied/cloned systems
  onCreateNewSystem(e) {
    // if user provided system name, we're done here else throw up a form and get the system name
    if (this.newSystemName) {
      const selectedSystem = this.systems.find(x => x.name = this.newSystem.name);
      const newEstimateSystemFromTenant: SystemViewModel = {
        id: null,
        estimateId: '',
        context: '',
        name: '',
        publish: false,//devnote:  akkiws for cloning of the NUD/New User Database System(s) to the Tenant on Tenant login
        color: '',
        uom: '',
        createdDate: null,
        modifiedDate: null,
        delete: false
      }
      newEstimateSystemFromTenant.color = selectedSystem.color;
      newEstimateSystemFromTenant.estimateId = null;
      newEstimateSystemFromTenant.context = EnvironmentEnum.estimate;
      newEstimateSystemFromTenant.publish = false;
      newEstimateSystemFromTenant.uom = selectedSystem.uom;
      newEstimateSystemFromTenant.delete = false;
      newEstimateSystemFromTenant.publish = false
      this.systemSelected.emit(newEstimateSystemFromTenant);
    }
    else {
      this.newSystem = { name: '' };
      this.popupVisible = true;
    }
  }

  onCancel() {
    this.form.instance.resetValues();
    this.popupVisible = false;
    this.newSystem = { name: '' };
  }

  //for custom/end user created system
  onFormSubmit() {
    const newCustomEstimateSystem: SystemViewModel = {
      id: '',
      estimateId: '',
      context: '',
      name: '',
      publish: false,//devnote:  for cloning of the NUD/New User Database System(s) to the Tenant on Tenant login
      color: '',
      uom: '',
      createdDate: '',
      modifiedDate: '',
      delete: false
    }
    newCustomEstimateSystem.uom = this.newSystem.uom;
    newCustomEstimateSystem.name = this.newSystem.name
    newCustomEstimateSystem.context = EnvironmentEnum.estimate;
    this.form.instance.resetValues();
    this.popupVisible = false;
    this.systemSelected.emit(newCustomEstimateSystem);
  }
}
