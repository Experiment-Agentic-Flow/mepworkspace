import { Component, OnInit, Input } from '@angular/core';
import { SystemViewModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss']
})
export class SystemComponent implements OnInit {
  @Input() isVisible: boolean;

  uoms: string[] = ['Imperial (feet, inches)', 'Metric (centimeters, meters)'];
  newSystem: SystemViewModel = {
    id: null,
    estimateId: null,
    context: null,
    publish: false,
    name: null,
    color: "#ffc0cb",
    uom: null,
    createdDate: null,
    modifiedDate: null
  }

  buttonOptionsCreateNewSystem: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: "btnSaveNewSystem" },
    width: '100px'
  };

  defaultColor: "#ffc0cb";
  constructor() { }

  ngOnInit() {
  }

  onColorChange(e) {

  }

  onFormSubmit() {

  }
  onShown() {

  }
  onCancel() {
    this.isVisible = false;
  }

  validateCallBackSystemNotTaken(e) {
    //const result = this.onBeforeSavingSystem(e.value, this.newSystemMaterial.id);
    // e.isValid = result;
    return e.isValid;
  }
}
