import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { RestSystemService, SystemViewModel } from '@hcworkspace/persist';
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

  submitButtonOptions: any = {
    text: "Save System",
    type: 'default',
    width: '100%',
    elementAttr: {id: 'btnSave'},
    useSubmitBehavior: true
  }

  constructor(private materialsService: RestSystemService, private route: ActivatedRoute) {  }
  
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

  onCreateNewSystem(e) {
    // if user provided system name, we're done here else throw up a form and get the system name
    if (this.newSystemName) {
      const tempSystem = new System();
      tempSystem.name = this.newSystemName;
      this.systemSelected.emit(tempSystem);
    }
    else {
      this.newSystem = {name: ''};
      this.popupVisible = true;
    }
  }

  onCancel() {
    this.form.instance.resetValues();
    this.popupVisible = false;
    this.newSystem = {name: ''};
  }

  onFormSubmit() {
    const tempSystem = new System();
    tempSystem.name = this.newSystem.name;

    this.form.instance.resetValues();
    this.popupVisible = false;

    this.systemSelected.emit(tempSystem);
  }
}
