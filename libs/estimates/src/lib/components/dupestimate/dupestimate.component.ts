import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { DuplicateEstimateViewModel } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-dupestimate',
  templateUrl: './dupestimate.component.html',
  styleUrls: ['./dupestimate.component.scss']
})
export class DupestimateComponent implements OnInit {
  @ViewChild(DxFormComponent) duplicateForm: DxFormComponent;

  @Input() model: DuplicateEstimateViewModel;
  @Output() duplcateComplete: EventEmitter<DuplicateEstimateViewModel> = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

  onFormSubmit(e) {
    e.preventDefault();
    if (this.duplicateForm.instance.validate().isValid){
      const copy = {...this.model};
      copy.duplicate = true;
      this.duplicateForm.instance.resetValues();
      this.duplcateComplete.emit(copy);
    }
  }

  onCancel() {
    const copy = {...this.model};
    copy.duplicate = false;
    this.duplicateForm.instance.resetValues();
    this.duplcateComplete.emit(copy);
  }
}
