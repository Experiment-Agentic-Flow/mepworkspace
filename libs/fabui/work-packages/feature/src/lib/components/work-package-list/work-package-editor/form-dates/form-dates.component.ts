import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, output, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { filter } from 'rxjs';
import { FabuiModusWcDate } from '@hcworkspace/fabui/shared/common/ui';
import { IWorkPackage } from '@hcworkspace/fabui/work-packages/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../../transloco.scope';

export interface DatesFormValue {
  dueDate: string | null;
  vdcDueDate: string | null;
  fabricationStartDate: string | null;
}

type DatesFormGroup = FormGroup<{
  dueDate: FormControl<string | null>;
  vdcDueDate: FormControl<string | null>;
  fabricationStartDate: FormControl<string | null>;
}>;

@Component({
  selector: 'fabui-wp-form-dates',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule, FabuiModusWcDate],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './form-dates.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./form-dates.component.scss'],
})
export class WpFormDatesComponent {
  readonly workPackage = input<IWorkPackage | null>(null);
  readonly statusIsReady = input<boolean>(false);

  readonly valueChange = output<DatesFormValue>();
  readonly validityChange = output<boolean>();
  readonly touched = output<void>();

  private _touched = false;

  private readonly formBuilder = inject(FormBuilder);

  readonly form: DatesFormGroup = this.formBuilder.group({
    dueDate: this.formBuilder.control<string | null>(null),
    vdcDueDate: this.formBuilder.control<string | null>(null),
    fabricationStartDate: this.formBuilder.control<string | null>(null),
  });

  constructor() {
    effect(() => {
      const wp = this.workPackage();
      this._touched = false;
      this.form.markAsPristine();
      if (!wp) return;
      this.form.patchValue(
        {
          dueDate: wp.dueDate ?? null,
          vdcDueDate: wp.vdcDueDate ?? null,
          fabricationStartDate: wp.fabricationStartDate ?? null,
        },
        { emitEvent: false }
      );
      this.validityChange.emit(this.form.valid);
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.emitValueChange();
      this.validityChange.emit(this.form.valid);
    });

    this.form.valueChanges
      .pipe(
        filter(() => this.form.dirty),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        if (!this._touched) {
          this._touched = true;
          this.touched.emit();
        }
      });

    effect(() => {
      const isReady = this.statusIsReady();
      const dueDateControl = this.form.controls.dueDate;
      if (isReady) {
        dueDateControl.addValidators(Validators.required);
      } else {
        dueDateControl.removeValidators(Validators.required);
      }
      dueDateControl.updateValueAndValidity({ emitEvent: false });
      this.validityChange.emit(this.form.valid);
    });
  }

  /**
   * Extract date-only portion (YYYY-MM-DD) from UTC datetime string.
   * FabuiModusWcDate now emits ISO 8601 UTC datetime strings (YYYY-MM-DDTHH:mm:ss.sssZ),
   * but the backend expects date-only strings (YYYY-MM-DD).
   */
  private extractDateOnly(utcDateTime: string | null | undefined): string | null {
    if (!utcDateTime) return null;
    // Extract first 10 characters: YYYY-MM-DD from YYYY-MM-DDTHH:mm:ss.sssZ
    return utcDateTime.substring(0, 10);
  }

  /**
   * Emit form value changes with date-only strings.
   */
  private emitValueChange(): void {
    const value = this.form.value;
    this.valueChange.emit({
      dueDate: this.extractDateOnly(value.dueDate),
      vdcDueDate: this.extractDateOnly(value.vdcDueDate),
      fabricationStartDate: this.extractDateOnly(value.fabricationStartDate),
    });
  }
}
