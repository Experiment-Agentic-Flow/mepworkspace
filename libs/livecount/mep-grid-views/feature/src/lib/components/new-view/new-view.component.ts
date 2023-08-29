import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ViewNode } from '@hcworkspace/livecount/mep-grid-views/model';

@Component({
  selector: 'mep-new-view',
  templateUrl: './new-view.component.html',
  styleUrls: ['./new-view.component.css'],
})
export class NewViewComponent implements OnInit {
  @Input() view: ViewNode;
  createViewForm: FormGroup;
  submitted = false;

  constructor(public formBuilder: FormBuilder) {}

  ngOnInit(): void {
    this.createViewForm = this.formBuilder.group({
      name: [this.view?.nodeName ?? '', [Validators.required]]
    });
  }

  
  get formControls(): { [key: string]: AbstractControl } {
    return this.createViewForm.controls;
  }

  onClose() {
    this.submitted = false;
   // this.layersFacade.toggleCreateLayerDialog(false);
  }

  onSaveView() {
    this.submitted = true;
    if (this.createViewForm.invalid) {
      return;
    }
     // this.mepGridViewsFacade.saveView(this.createViewForm.value.name, ''// gridConfig);
  }

}
