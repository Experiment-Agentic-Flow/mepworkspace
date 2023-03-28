import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { distinctUntilChanged, filter, takeUntil } from 'rxjs/operators';

import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { DxNumberBoxComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-takeoff-measure',
  templateUrl: './takeoff-measure.component.html',
  styleUrls: ['./takeoff-measure.component.scss'],
})
export class TakeoffMeasureComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  @Input() isValidationEnabled = false;
  @Input() isMeasureTypeVisible = true;

  @ViewChild('countInput') countInput: DxNumberBoxComponent;
  @ViewChild('lengthInput') lengthInput: DxNumberBoxComponent;

  private unsubscribe$ = new Subject();
  readonly formControlName = 'takeoffMeasure';

  private isTakeoffMeasureTypeReadOnly = false;
  private ignoreMeasureTypeChange = false;

  readonly measureForm = this.formBuilder.group({
    measureType: [ItemMeasureType.Count],
    count: new FormControl<number>(null, [this.validateCount.bind(this)]),
    length: new FormControl<number>(null, [this.validateLength.bind(this)]),
  });

  readonly measureTypes: { displayName: string; value: ItemMeasureType }[];

  constructor(private takeoffMeasureFacade: TakeoffMeasureFacade, private formBuilder: FormBuilder) {
    this.measureTypes = Object.entries(ItemMeasureType).map(([key, value]) => ({ displayName: key, value }));
  }

  private validateCount(control: FormControl) {
    const countValueIsValid = control.value || control.value === 0;
    if (this.isMeasureTypeVisible) {
      // Only Count entry allowed
      if (
        this.measureForm &&
        this.measureForm.controls.measureType.value === ItemMeasureType.Count &&
        !countValueIsValid
      ) {
        return { required: true };
      }
    } else {
      // Count & Length entry allowed
      if (!countValueIsValid) {
        const lengthValueIsValid = this.lengthInput?.value || this.lengthInput?.value === 0;
        if (this.measureForm && !lengthValueIsValid) {
          return { required: true };
        }
      }
    }
    return null;
  }

  private validateLength(control: FormControl) {
    const lengthValueIsValid = control.value || control.value === 0;
    if (this.isMeasureTypeVisible) {
      // Only Length entry allowed
      if (
        this.measureForm &&
        this.measureForm.controls.measureType.value === ItemMeasureType.Length &&
        !lengthValueIsValid
      ) {
        return { required: true };
      }
    } else {
      // Count & Length entry allowed
      if (!lengthValueIsValid) {
        const countValueIsValid = this.countInput?.value || this.countInput?.value === 0;
        if (this.measureForm && !countValueIsValid) {
          return { required: true };
        }
      }
    }
    return null;
  }

  ngOnInit(): void {
    this.updateFormOnTakeoffChange();
    this.updateTakeoffOnFormEdits();

    this.takeoffForm.addControl(this.formControlName, this.measureForm, { emitEvent: false });

    this.focusQuantityInput();

    this.takeoffMeasureFacade.updateTakeoffCount$.pipe(takeUntil(this.unsubscribe$)).subscribe((count) => {
      //Allow for undo
      if (count.quantity === 0) {
        this.takeoffMeasureFacade.takeoffCountCleared();
      } else {
        this.countInput.value = count.quantity;
      }
    });

    this.takeoffMeasureFacade.updateTakeoffLength$.pipe(takeUntil(this.unsubscribe$)).subscribe((length) => {
      //Allow for undo
      if (length.quantity === 0 && (this.lengthInput.value === null || this.lengthInput.value > 0)) {
        this.takeoffMeasureFacade.takeoffLengthCleared();
      } else {
        this.lengthInput.value = length.quantity;
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.takeoffForm.removeControl(this.formControlName);
  }

  onMeasureTypeChange() {
    this.takeoffMeasureFacade.measureTypeSelected(this.measureForm.controls.measureType.value);
    this.focusQuantityInput();
  }

  onCountCleared() {
    this.takeoffMeasureFacade.takeoffCountCleared();
  }

  onLengthCleared() {
    this.takeoffMeasureFacade.takeoffLengthCleared();
  }

  focusQuantityInput() {
    setTimeout(() => {
      if (!this.isMeasureTypeVisible) {
        this.lengthInput.instance.focus();
        return;
      }

      switch (this.measureForm.controls.measureType.value) {
        case ItemMeasureType.Count:
          this.countInput.instance.focus();
          break;
        case ItemMeasureType.Length:
          this.lengthInput.instance.focus();
          break;
      }
    }, 1000);
  }

  private updateFormOnTakeoffChange() {
    this.takeoffMeasureFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((takeoff) => {
        this.measureForm.controls.measureType.setValue(takeoff.measureType, { emitEvent: false });
        this.measureForm.controls.count.setValue(takeoff.count, { emitEvent: false });
        this.measureForm.controls.length.setValue(takeoff.length, { emitEvent: false });
      });

    this.takeoffMeasureFacade.isTakeoffMeasureTypeReadOnly$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe$))
      .subscribe((isTakeoffMeasureTypeReadOnly) => {
        this.isTakeoffMeasureTypeReadOnly = isTakeoffMeasureTypeReadOnly;
        this.ignoreMeasureTypeChange = true;
        if (isTakeoffMeasureTypeReadOnly) {
          this.measureForm.controls.measureType.disable();
        } else {
          this.measureForm.controls.measureType.enable();
        }
        this.ignoreMeasureTypeChange = false;
      });
  }

  private updateTakeoffOnFormEdits() {
    this.measureForm.controls.count.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((count) => {
      this.takeoffMeasureFacade.countUpdated(count);
    });

    this.measureForm.controls.length.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((length) => {
      this.takeoffMeasureFacade.lengthUpdated(length);
    });

    this.measureForm.controls.measureType.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((measureType: ItemMeasureType) => {
        if (!this.ignoreMeasureTypeChange) {
          this.takeoffMeasureFacade.measureTypeSelected(measureType);
        }
      });
  }
}
