import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CreateWorkspaceCallbackData } from '@hcworkspace/shared/canvas-framework/util';

@Component({
  selector: 'mep-create-workspace-popup',
  templateUrl: './create-workspace-popup.component.html',
  styleUrls: ['./create-workspace-popup.component.scss'],
})
export class CreateWorkspacePopupComponent implements OnInit {
  workspace: any;
  private saveCallback: () => void;
  private cancelCallback: () => void;

  isFormSubmitted: boolean;
  form: FormGroup;
  get label() {
    return this.form.get('label');
  }

  constructor(formBuilder: FormBuilder) {
    this.form = formBuilder.group({
      label: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.reset();
  }

  display(data: CreateWorkspaceCallbackData) {
    this.workspace = data.workspace;
    this.label.setValue(this.workspace.label);

    this.saveCallback = data.saveCallback;
    this.cancelCallback = data.cancelCallback;
  }

  save() {
    if (!this.workspace) {
      return;
    }

    this.label.setValue((this.label.value || '').trim());

    this.isFormSubmitted = true;
    if (this.form.invalid) {
      return;
    }

    this.workspace.set({
      label: this.label.value,
    });
    this.saveCallback();

    this.reset();
  }

  cancel() {
    if (!this.cancelCallback) {
      return;
    }

    this.cancelCallback();

    this.reset();
  }

  private reset() {
    this.workspace = null;
    this.saveCallback = null;
    this.cancelCallback = null;

    this.isFormSubmitted = false;
  }
}
