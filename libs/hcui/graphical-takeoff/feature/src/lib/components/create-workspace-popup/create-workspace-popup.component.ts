import { Component, OnInit } from '@angular/core';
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

  ngOnInit(): void {
    this.reset();
  }

  display(data: CreateWorkspaceCallbackData) {
    this.workspace = data.workspace;
    this.saveCallback = data.saveCallback;
    this.cancelCallback = data.cancelCallback;
  }

  save() {
    if (!this.workspace) {
      return;
    }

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
  }
}
