import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { AbstractControl, AbstractControlOptions, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil, withLatestFrom } from 'rxjs/operators';

import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { DxNumberBoxComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-takeoff-measure',
  templateUrl: './takeoff-measure.component.html',
  styleUrls: ['./takeoff-measure.component.scss'],
  providers: [TakeoffMeasureFacade]
})
export class TakeoffMeasureComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() takeoffForm: FormGroup;
  @Input() isMeasureTypeVisible = true;
  @Input() isCountDisabled = false;
  @Input() isLengthDisabled = false;
  @Input() minCountValue = 0;
  @Input() minLengthValue = 0;
  @Input() isMeasureTypeReadOnly = false;
  @Input() isFocused = false;
  @Input() alwaysShowClearButton = false;

  @Output() lengthChanged = new EventEmitter();
  @Output() countChanged = new EventEmitter();

  @ViewChild('countInput') countInput: DxNumberBoxComponent;
  @ViewChild('lengthInput') lengthInput: DxNumberBoxComponent;

  private unsubscribe$ = new Subject<void>();
  private withoutEmit = { emitEvent: false };
  readonly formControlName = 'takeoffMeasure';

  readonly measureForm = this.formBuilder.group(
    {
      measureType: new FormControl<ItemMeasureType>(ItemMeasureType.Count),
      count: new FormControl<number>(undefined, [this.countValidator.bind(this)]),
      length: new FormControl<number>(undefined, [this.lengthValidator.bind(this)]),
    },
    { validators: [this.countLengthValidator.bind(this)] } as AbstractControlOptions
  );

  readonly measureTypes: { displayName: string; value: ItemMeasureType }[];

  isMeasureReadOnly$: Observable<boolean>;
  measureIsNotEditable$: Observable<boolean>;

  constructor(private takeoffMeasureFacade: TakeoffMeasureFacade, private formBuilder: FormBuilder) {
    this.measureTypes = Object.entries(ItemMeasureType).map(([key, value]) => ({ displayName: key, value }));
  }

  ngOnInit(): void {
    this.takeoffForm.addControl(this.formControlName, this.measureForm);

    this.disableCountLengthOnMeasureTypeChange();
    this.updateFormValuesOnStateChange();
    this.updateStateOnFormEdits();

    this.takeoffMeasureFacade.updateTakeoffCount$
      .pipe(
        filter(() => this.measureForm.controls.count.enabled),
        map((count) => (count.quantity >= this.minCountValue ? count.quantity : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((count) => {
        this.measureForm.controls.count.setValue(count);
      });

    this.takeoffMeasureFacade.updateTakeoffLength$
      .pipe(
        filter(() => this.measureForm.controls.length.enabled),
        map((length) => (length.quantity >= this.minLengthValue ? length.quantity : undefined)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((length) => {
        this.measureForm.controls.length.setValue(length);
      });

    this.isMeasureReadOnly$ = this.takeoffMeasureFacade.isTakeoffMeasureReadOnly$.pipe(
      distinctUntilChanged(),
      takeUntil(this.unsubscribe$)
    );

    this.measureIsNotEditable$ = combineLatest([
      this.takeoffMeasureFacade.isInEditMode$,
      this.takeoffMeasureFacade.isTakeoffMeasureReadOnly$,
      this.takeoffMeasureFacade.isInLinkingMode$
    ]).pipe(map(([isInEditMode, isTakeoffMeasureReadOnly, isInLinkingMode]) => {
      return isTakeoffMeasureReadOnly && (isInEditMode || isInLinkingMode);
    }));

  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.isCountDisabled && changes.isCountDisabled.currentValue) {
      this.measureForm.controls.count.disable(this.withoutEmit);
      this.measureForm.controls.count.setValue(undefined);
    } else {
      this.measureForm.controls.count.enable(this.withoutEmit);
    }

    if (changes.isLengthDisabled && changes.isLengthDisabled.currentValue) {
      this.measureForm.controls.length.disable(this.withoutEmit);
      this.measureForm.controls.length.setValue(undefined);
    } else {
      this.measureForm.controls.length.enable(this.withoutEmit);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.takeoffForm.removeControl(this.formControlName);
  }

  onMeasureTypeChange() {
    this.focusQuantityInput();
  }

  onCountCleared() {
    this.takeoffMeasureFacade.countCleared();
    if (!this.isMeasureTypeVisible) {
      this.takeoffMeasureFacade.lengthCleared();
      this.measureForm.controls.length.reset();
    }
  }

  onLengthCleared() {
    this.takeoffMeasureFacade.lengthCleared();
    if (!this.isMeasureTypeVisible) {
      this.takeoffMeasureFacade.countCleared();
      this.measureForm.controls.count.reset();
    }
  }

  focusQuantityInput() {
    setTimeout(() => {
      switch (this.measureForm.controls.measureType.value) {
        case ItemMeasureType.Count:
          this.countInput.instance?.focus();
          break;
        case ItemMeasureType.Length:
          this.lengthInput.instance?.focus();
          break;
      }
    }, 1000);
  }

  private countLengthValidator(form: FormGroup) {
    if (
      !this.isMeasureTypeVisible &&
      (this.countValidator(form.controls.count) || this.lengthValidator(form.controls.length))
    ) {
      return { invalid: true };
    }
    return null;
  }

  private countValidator(control: AbstractControl) {
    const result =
      control.enabled && this.isQuantityInvalid(control.value, this.minCountValue) ? { required: true } : null;
    return result;
  }

  private lengthValidator(control: AbstractControl) {
    const result =
      control.enabled && this.isQuantityInvalid(control.value, this.minLengthValue) ? { required: true } : null;
    return result;
  }

  private updateFormValuesOnStateChange() {
    this.takeoffMeasureFacade.takeoffMeasure$
      .pipe(
        filter((measure) => !!measure),
        distinctUntilChanged(),
        withLatestFrom(this.takeoffMeasureFacade.isInEditMode$),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([measure, isInEditMode]) => {
        this.measureForm.controls.measureType.setValue(measure.measureType, this.withoutEmit);
        this.measureForm.controls.count.setValue(measure.count, this.withoutEmit);
        this.measureForm.controls.length.setValue(measure.length, this.withoutEmit);

        //Allow for when the values are set from state, and emit is false
        //Allow for when editing the save changes is disabled before changes are made
        if (this.measureForm.status === 'VALID' && !isInEditMode){
          this.measureForm.setErrors(null);
        }
      });
  }

  private updateStateOnFormEdits() {
    this.measureForm.controls.count.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((count) => {
      this.takeoffMeasureFacade.countUpdated(count);
      this.countChanged.emit(count);
    });

    this.measureForm.controls.length.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((length) => {
      this.takeoffMeasureFacade.lengthUpdated(length);
      this.lengthChanged.emit(length);
    });

    this.measureForm.controls.measureType.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((measureType: ItemMeasureType) => {
        this.takeoffMeasureFacade.measureTypeSelected(measureType);
      });
  }

  private isQuantityInvalid(quantity: number | null, minQuantity: number) {
    return quantity === null || quantity === undefined || quantity < minQuantity;
  }

  private disableCountLengthOnMeasureTypeChange() {
    this.takeoffMeasureFacade.takeoffMeasure$
      .pipe(
        filter((takeoff) => !!takeoff && !!this.isMeasureTypeVisible),
        map((takeoff) => takeoff.measureType),
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((measureType) => {
        if (measureType === ItemMeasureType.Count) {
          this.measureForm.controls.length.disable(this.withoutEmit);
          this.measureForm.controls.count.enable(this.withoutEmit);
        } else {
          this.measureForm.controls.count.disable(this.withoutEmit);
          this.measureForm.controls.length.enable(this.withoutEmit);
        }
      });
  }
  ngAfterViewInit(): void {
    if (this.isFocused) {
      this.focusQuantityInput();
    }
  }
}
