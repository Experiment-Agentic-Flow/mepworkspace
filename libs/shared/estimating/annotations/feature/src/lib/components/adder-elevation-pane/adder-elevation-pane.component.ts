import { Component, computed, effect, forwardRef, ViewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, NG_VALIDATORS, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { verticalLength } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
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
  standalone: false
})
export class AdderElevationPaneComponent {
  @ViewChild(DxNumberBoxComponent) adderElevationNumberInput: DxNumberBoxComponent;

  readonly adderElevationMode = computed(() => this.stateService.canvasSettings().verticalLength);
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
    if (this.adderElevationMode() === verticalLength.adder) {
      validators.push(Validators.min(0.01)); // ensure non-zero positive values
    }
    if (this.adderElevationMode() === verticalLength.elevation) {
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
    this.adderElevationControl.setValue(e.value);
  }

  onFocusIn(e) {
    let inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.select();
  }
}
