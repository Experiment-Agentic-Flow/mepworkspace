import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { SystemSetupViewModel, MeasurementSystem } from '@hcworkspace/persist';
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
  @Input() tenantSystems: SystemSetupViewModel[];
  @Output() systemSelected: EventEmitter<System> = new EventEmitter();
  systems: SystemSetupViewModel[];
  newSystemName: string;
  popupVisible = false;
  newSystem: any;
  uoms: string[];
  submitButtonOptions: any = {
    text: "Save System",
    type: 'default',
    width: '100%',
    elementAttr: { id: 'btnSave' },
    useSubmitBehavior: true
  }

  constructor(private route: ActivatedRoute) { }

  ngOnInit() {
    this.initUomOptions();
    this.systems = this.route.snapshot.data['systemsetuptenant'];
    this.selectBox.open();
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

  addTag(name) {
    return { name: name, tag: true };
  }

  onChange(system: any) {
    this.systemSelected.emit(system);
  }

  onSearch(search) {
    this.newSystemName = search;
  }

  //this is when user enters a custom system by typing it in and circumvents the popup
  onCreateNewSystem(e) {
    // if user provided system name, we're done here else throw up a new system form and get the system name
    if (this.newSystemName) {

      const newEstimateSystemFromTenant: SystemSetupViewModel = {
        id: null,
        context: null,
        estimateId: '',
        name: this.newSystemName,
        color: "#ff0000", //just a default color of red
        createdDate: null,
        modifiedDate: null,
        delete: false,
        pickLists: null,
        update: false, // used in app to indicate if this object is in update mode
        jobItem: false,
        measurementSystem: null
      }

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

  //for custom/end user created system using the popup from ngselect
  onFormSubmit() {
    const newCustomEstimateSystem: SystemSetupViewModel = {
      id: null,
      context: null,
      estimateId: '',
      name: this.newSystem.name,
      color: "#ff0000", //just a default color of red
      measurementSystem: this.newSystem.measurementSystem,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false
    };
    this.form.instance.resetValues();
    this.popupVisible = false;
    this.systemSelected.emit(newCustomEstimateSystem);
  }
}
