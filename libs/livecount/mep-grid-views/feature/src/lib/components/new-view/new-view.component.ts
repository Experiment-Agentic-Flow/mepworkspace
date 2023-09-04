import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { View } from '@hcworkspace/livecount/quantity-takeoff/model';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-new-view',
  templateUrl: './new-view.component.html',
  styleUrls: ['./new-view.component.scss'],
})
export class NewViewComponent implements OnInit {
  @Input() gridState: any;
  @Input() views: any[] = [];
  createViewForm: FormGroup;
  submitted = false;

  constructor(
    public formBuilder: FormBuilder,
    private mepGridViewsFacade: MepGridViewsFacade,
    private userSettingsFacade: SharedUserSettingsFacade
  ) {}

  ngOnInit(): void {
    this.createViewForm = this.formBuilder.group({
      name: ['', [Validators.required]],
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

    let view: View = { id: Guid.create().toString(), name: this.createViewForm.value.name, gridConfig: this.gridState };
    let gridViews = [...this.views, {...view}];

    this.userSettingsFacade.updateUserSettings('gridViews', gridViews);
    this.mepGridViewsFacade.toggleCreateViewDialog(false);
  }
}
