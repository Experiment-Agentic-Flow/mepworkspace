import { Component, Input, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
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
  @Input() isMeasureTypeVisible = true;

  @ViewChild('countInput') countInput: DxNumberBoxComponent;
  @ViewChild('lengthInput') lengthInput: DxNumberBoxComponent;

  private unsubscribe$ = new Subject();
  private withoutEmit = { emitEvent: false };
  readonly formControlName = 'takeoffMeasure';

  readonly measureForm = this.formBuilder.group({
    measureType: new FormControl<ItemMeasureType>(ItemMeasureType.Count),
    count: new FormControl<number>(null, [this.validateCount.bind(this)]),
    length: new FormControl<number>(null, [this.validateLength.bind(this)]),
  });

  readonly measureTypes: { displayName: string; value: ItemMeasureType }[];

  isMeasureReadOnly$: Observable<boolean>;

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
    this.updateFormValuesOnTakeoffChange();
    this.updateTakeoffStateOnFormEdits();

    this.takeoffForm.addControl(this.formControlName, this.measureForm, this.withoutEmit);

    this.focusQuantityInput();

    this.takeoffMeasureFacade.updateTakeoffCount$.pipe(takeUntil(this.unsubscribe$)).subscribe((count) => {
      this.measureForm.controls.count.setValue(count.quantity);
    });

    this.takeoffMeasureFacade.updateTakeoffLength$.pipe(takeUntil(this.unsubscribe$)).subscribe((length) => {
      this.measureForm.controls.length.setValue(length.quantity);
    });

    this.isMeasureReadOnly$ = this.takeoffMeasureFacade.isTakeoffMeasureTypeReadOnly$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe$));
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.takeoffForm.removeControl(this.formControlName);
  }

  onMeasureTypeChange() {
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

  private updateFormValuesOnTakeoffChange() {
    this.takeoffMeasureFacade.takeoffMeasure$
      .pipe(
        filter((measure) => !!measure),
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((measure) => {
        this.measureForm.controls.measureType.setValue(measure.measureType, this.withoutEmit);
        this.measureForm.controls.count.setValue(measure.count, this.withoutEmit);
        this.measureForm.controls.length.setValue(measure.length, this.withoutEmit);
      });
  }

  private updateTakeoffStateOnFormEdits() {
    this.measureForm.controls.count.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((count) => {
      this.takeoffMeasureFacade.countUpdated(count);
    });

    this.measureForm.controls.length.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((length) => {
      this.takeoffMeasureFacade.lengthUpdated(length);
    });

    this.measureForm.controls.measureType.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((measureType: ItemMeasureType) => {
          this.takeoffMeasureFacade.measureTypeSelected(measureType);
      });
  }
}
