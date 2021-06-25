import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CreateWorkspaceCallbackData } from '@hcworkspace/shared/canvas-framework/util';
import { Scale } from '@hcworkspace/shared/drawings/data-access';
import { Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-create-workspace-popup',
  templateUrl: './create-workspace-popup.component.html',
  styleUrls: ['./create-workspace-popup.component.scss'],
})
export class CreateWorkspacePopupComponent implements OnInit {
  workspace: any;
  scales$: Observable<Scale[]>;
  private saveCallback: () => void;
  private cancelCallback: () => void;

  isFormSubmitted: boolean;
  form: FormGroup;
  get label() {
    return this.form.get('label');
  }
  get detailScale() {
    return this.form.get('detailScale');
  }

  constructor(formBuilder: FormBuilder, stateService: StateService) {
    this.form = formBuilder.group({
      label: ['', [Validators.required]],
      detailScale: [null, [Validators.required]],
    });

    this.scales$ = stateService.allScales$;
  }

  ngOnInit(): void {
    this.reset();
  }

  display(data: CreateWorkspaceCallbackData) {
    this.workspace = data.workspace;
    this.label.setValue(this.workspace.label);
    this.setDetailScaleValue(this.workspace.detailScale);

    this.saveCallback = data.saveCallback;
    this.cancelCallback = data.cancelCallback;
  }

  private setDetailScaleValue(detailScale: Scale) {
    const detailScaleId = detailScale?.id;
    if (!detailScaleId) {
      return;
    }

    this.scales$
      .pipe(
        take(1),
        map((scales) => scales.find((scale) => scale?.id === detailScaleId)),
        filter((scale) => Boolean(scale))
      )
      .subscribe((scale) => {
        this.detailScale.setValue(scale);
      });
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
      detailScale: this.detailScale.value,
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
