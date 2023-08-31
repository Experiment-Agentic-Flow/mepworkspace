import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { ViewNode } from '@hcworkspace/livecount/mep-grid-views/model';

@Component({
  selector: 'mep-new-view',
  templateUrl: './new-view.component.html',
  styleUrls: ['./new-view.component.scss'],
})
export class NewViewComponent implements OnInit {
  @Input() view: ViewNode;
  createViewForm: FormGroup;
  submitted = false;

  constructor(public formBuilder: FormBuilder, private mepGridViewsFacade: MepGridViewsFacade) {}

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
    this.mepGridViewsFacade.toggleCreateViewDialog(false);
  }

  onSaveView() {
    this.submitted = true;
    if (this.createViewForm.invalid) {
      return;
    }
     // this.mepGridViewsFacade.saveView(this.createViewForm.value.name, ''// gridConfig);
  }

}
