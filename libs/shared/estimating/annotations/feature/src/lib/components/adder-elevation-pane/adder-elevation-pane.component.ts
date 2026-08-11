import { Component, computed, effect, forwardRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, NG_VALIDATORS, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { verticalLength } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-adder-elevation-pane',
  templateUrl: './adder-elevation-pane.component.html',
  styleUrls: ['./adder-elevation-pane.component.scss'],
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => AdderElevationPaneComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AdderElevationPaneComponent {
  @ViewChild(DxNumberBoxComponent) adderElevationNumberInput: DxNumberBoxComponent;

  readonly isAdder = computed(() => this.stateService.canvasSettings().verticalLength === verticalLength.adder);
  readonly adderOrElevationValue = this.sharedGraphicalTakeoffApi.adderOrElevationValue;
  readonly verticalLengthEnabled = this.sharedGraphicalTakeoffApi.verticalLengthEnabled;

  readonly adderElevationForm = this.createAdderElevationForm();
  private readonly currentFormValue = toSignal(this.adderElevationControl.valueChanges);

  readonly commitButtonEnabled = computed(() => this.adderOrElevationValue() !== this.currentFormValue());

  get adderElevationControl() {
    return this.adderElevationForm.get('adderOrElevationValue');
  }

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private stateService: StateService
  ) {
    effect(() => {
      const adderOrElevationValue = this.adderOrElevationValue();

      this.adderElevationForm?.patchValue({ adderOrElevationValue: adderOrElevationValue });
    });

    effect(() => {
      const verticalLengthEnabled = this.verticalLengthEnabled();

      if (verticalLengthEnabled) {
        setTimeout(() => {
          this.adderElevationNumberInput.instance.focus();
        }, 10);
      }
    });
  }

  private createAdderElevationForm() {
    const validators = [Validators.required, Validators.minLength(1), Validators.max(9999)];
    if (!this.isAdder()) {
      validators.push(Validators.min(-9999));
    }

    return new FormGroup({
      adderOrElevationValue: new FormControl(this.adderOrElevationValue(), validators),
    });
  }

  onSubmit() {
    this.annotationsFacade.updateCurrentAdderOrElevationValue(this.adderElevationControl.value);
  }

  onValueChanged(e) {
    if (this.isAdder()) {
      if (e.value < 0) {
        this.adderElevationControl.setValue(Math.abs(e.value));
      }

      this.onSubmit();
    }
  }

  onFocusIn(e) {
    let inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.select();
  }
}
