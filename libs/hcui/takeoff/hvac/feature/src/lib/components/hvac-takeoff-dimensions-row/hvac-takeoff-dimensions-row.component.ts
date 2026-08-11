import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-hvac-dimensions-row',
  templateUrl: './hvac-takeoff-dimensions-row.component.html',
  styleUrls: ['./hvac-takeoff-dimensions-row.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: HvacTakeoffDimensionsRowComponent,
    },
    {
      provide: NG_VALIDATORS,
      multi: true,
      useExisting: HvacTakeoffDimensionsRowComponent,
    },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HvacTakeoffDimensionsRowComponent implements ControlValueAccessor, Validator {
  @Input() label1: string;
  @Input() label2: string;
  @Input() dimension1Min: number;
  @Input() dimension2Min: number;
  @Input() dimension1Max: number;
  @Input() dimension2Max: number;

  dimension1?: number;
  dimension2?: number;
  onChange = (dimension) => {};

  onTouched = () => {};

  touched = false;
  disabled = false;

  constructor(private translocoService: TranslocoService) {}

  validate(control: AbstractControl<any, any>): ValidationErrors {
    const errorsMap = new Map();

    //invalidate the control when not called from a change
    if (control.touched === false) {
      errorsMap['default'] = null;
    } else {
      if (this.dimension1 < this.dimension1Min || this.dimension1 > this.dimension1Max) {
        const errorParams = {
          shortName: this.label1,
          minValue: this.dimension1Min,
          maxValue: this.dimension1Max,
        };
        errorsMap['validationMessage1'] = this.translocoService.translate(
          'hvacTakeoffFeature.dimensionRowComponment.minMaxError',
          errorParams
        );
      }

      if (this.dimension2 < this.dimension2Min || this.dimension2 > this.dimension2Max) {
        const errorParams = {
          shortName: this.label2,
          minValue: this.dimension2Min,
          maxValue: this.dimension2Max,
        };
        errorsMap['validationMessage2'] = this.translocoService.translate(
          'hvacTakeoffFeature.dimensionRowComponment.minMaxError',
          errorParams
        );
      }
    }
    return errorsMap;
  }

  dimension1Changed(e) {
    this.markAsTouched();
    this.dimension1 = e.value;
    this.onChange({ label: this.label1, value: this.dimension1 });
  }

  dimension2Changed(e) {
    this.markAsTouched();
    this.dimension2 = e.value;
    this.onChange({ label: this.label2, value: this.dimension2 });
  }

  writeValue(dimension?: number): void {
    this.dimension1 = dimension;
  }

  registerOnChange(onChange: any): void {
    this.onChange = onChange;
  }

  registerOnTouched(onTouched: any) {
    this.onTouched = onTouched;
  }

  markAsTouched() {
    if (!this.touched) {
      this.onTouched();
      this.touched = true;
    }
  }
}
