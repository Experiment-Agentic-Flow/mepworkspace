import { Component, computed, effect, forwardRef, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, NG_VALIDATORS, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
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
})
export class AdderElevationPaneComponent implements OnInit {
  readonly adderElevationMode = computed(() => this.stateService.canvasSettings().verticalLength);
  readonly settingsAdderValue = computed(() => this.stateService.canvasSettings().adderValue);
  adderOrElevationValue: number;

  @ViewChild(DxNumberBoxComponent) adderElevationNumberInput: DxNumberBoxComponent;

  adderElevationForm!: FormGroup;
  commitButtonEnabled = false;

  get adderElevationControl() {
    return this.adderElevationForm.get('adderOrElevationValue');
  }

  readonly isAdderElevationPaneVisible = this.sharedGraphicalTakeoffApi.isAdderElevationPaneVisible;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private stateService: StateService
  ) {
    effect(() => {
      const currentAdderOrElevationValue = this.annotationsFacade.currentAdderOrElevationValue();

      if (this.adderElevationMode() === verticalLength.adder) {
        this.adderOrElevationValue = currentAdderOrElevationValue ?? this.settingsAdderValue();
      } else if (this.adderElevationMode() === verticalLength.elevation) {
        this.adderOrElevationValue = currentAdderOrElevationValue;
      }

      this.adderElevationForm?.patchValue({ adderOrElevationValue: this.adderOrElevationValue });
    });

    effect(() => {
      const showAdderElevationPane = this.isAdderElevationPaneVisible();

      if (showAdderElevationPane) {
        setTimeout(() => {
          this.adderElevationNumberInput.instance.focus();
        }, 10);
      }
    });

    effect(() => {
      const canvasToolName = this.sharedGraphicalTakeoffApi.canvasTool()?.name;
      if (
        canvasToolName === AnnotationGroupType.lengthTakeoff &&
        this.adderElevationMode() === 'Elevation' &&
        this.adderOrElevationValue !== null &&
        this.adderOrElevationValue !== 0
      ) {
        this.commitButtonEnabled = true;
      }
    });
  }

  ngOnInit(): void {
    this.createAdderElevationForm();
  }

  private createAdderElevationForm(): void {
    const validators = [Validators.required, Validators.minLength(1), Validators.max(9999)];
    if (this.adderElevationMode() === 'Adder') {
      validators.push(Validators.min(0.01)); // ensure non-zero positive values
    }
    if (this.adderElevationMode() === 'Elevation') {
      validators.push(Validators.min(-9999));
    }

    let formValue = this.adderOrElevationValue;

    if (
      (this.adderElevationMode() === 'Elevation' && !this.adderOrElevationValue === null) ||
      this.adderOrElevationValue === 0
    ) {
      formValue = null;
    }

    this.adderElevationForm = new FormGroup({
      adderOrElevationValue: new FormControl(formValue, validators),
    });
  }

  onSubmit() {
    this.commitButtonEnabled = false;
    this.annotationsFacade.updateCurrentAdderOrElevationValue(this.adderElevationControl.value);
  }

  onValueChanged(e) {
    this.commitButtonEnabled = true;
    this.adderElevationControl.setValue(e.value);
  }

  onFocusIn(e) {
    let inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.select();
  }
}
