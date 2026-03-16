import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  signal,
} from '@angular/core';
import { AbstractControl, AbstractControlOptions, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeUntil } from 'rxjs/operators';

import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { DxNumberBoxComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-takeoff-measure',
  templateUrl: './takeoff-measure.component.html',
  styleUrls: ['./takeoff-measure.component.scss'],
  providers: [TakeoffMeasureFacade],
  standalone: false,
})
export class TakeoffMeasureComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() takeoffForm: FormGroup;
  @Input() isMeasureTypeVisible = true;
  @Input() isParallelRunsVisible = false;
  @Input() isCountDisabled = false;
  @Input() isLengthDisabled = false;
  @Input() minCountValue = 0;
  @Input() minLengthValue = 0;
  @Input() isMeasureTypeReadOnly = false;
  @Input() isFocused = false;

  @Output() lengthChanged = new EventEmitter();
  @Output() countChanged = new EventEmitter();

  @ViewChild('countInput') countInput: DxNumberBoxComponent;
  @ViewChild('lengthInput') lengthInput: DxNumberBoxComponent;

  private unsubscribe$ = new Subject<void>();
  private withoutEmit = { emitEvent: false };
  private isFormSyncInProgress = false;
  readonly formControlName = 'takeoffMeasure';
  readonly measureForm = this.formBuilder.group(
    {
      measureType: new FormControl<ItemMeasureType>(ItemMeasureType.Count),
      count: new FormControl<number>(undefined, [this.countValidator.bind(this)]),
      length: new FormControl<number>(undefined, [this.lengthValidator.bind(this)]),
      parallelRuns: new FormControl<number>(1, [this.parallelRunsValidator.bind(this)]),
    },
    { validators: [this.countLengthValidator.bind(this)] } as AbstractControlOptions
  );
  readonly measureTypes: { displayName: string; value: ItemMeasureType }[];

  // Values should be displayed as empty when the quantity fields are disabled and the value is 0
  disabledFormatter = {
    formatter: (value) => (value || '').toString(),
    //parser: (text) => +text,
  };
  isMeasureLinked$: Observable<boolean>;
  showClearButton = signal(null);
  isMeasureLinkedOnLoad = signal(false);

  constructor(
    private takeoffMeasureFacade: TakeoffMeasureFacade,
    private formBuilder: FormBuilder
  ) {
    this.measureTypes = Object.entries(ItemMeasureType).map(([key, value]) => ({ displayName: key, value }));
  }

  ngOnInit(): void {
    this.takeoffForm.addControl(this.formControlName, this.measureForm);

    this.disableCountLengthOnMeasureTypeChange();
    this.handleStateValueChanges();
    this.handleFormValueChanges();

    this.isMeasureLinked$ = this.takeoffMeasureFacade.isMeasureLinked$.pipe(distinctUntilChanged());

    this.handleMeasureLinkedOnLoad();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.isCountDisabled && changes.isCountDisabled.currentValue) {
      this.measureForm.controls.count.disable();
    } else {
      this.measureForm.controls.count.enable();
    }

    if (changes.isLengthDisabled && changes.isLengthDisabled.currentValue) {
      this.measureForm.controls.length.disable();
    } else {
      this.measureForm.controls.length.enable();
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

  private handleMeasureLinkedOnLoad() {
    this.takeoffMeasureFacade.isMeasureLinked$
      .pipe(
        filter((isLinked) => isLinked !== null),
        take(1)
      )
      .subscribe((isLinkedFromLoad) => {
        this.showClearButton.set(!isLinkedFromLoad);
        this.isMeasureLinkedOnLoad.set(isLinkedFromLoad);
        if (isLinkedFromLoad) {
          this.measureForm.controls.count.disable();
          this.measureForm.controls.length.disable();
        }
      });
  }

  private focusQuantityInput() {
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

  private parallelRunsValidator(control: AbstractControl) {
    const value = control.value;
    const isInvalid =
      value === null ||
      value === undefined ||
      Number.isNaN(value) ||
      !Number.isInteger(value) ||
      value < 1 ||
      value > 100;

    return isInvalid ? { invalidParallelRuns: true } : null;
  }

  private handleStateValueChanges() {
    this.takeoffMeasureFacade.takeoffMeasure$
      .pipe(
        filter((measure) => !!measure),
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((measure) => {
        this.isFormSyncInProgress = true;
        this.measureForm.controls.measureType.setValue(measure.measureType);
        this.measureForm.controls.count.setValue(measure.count);
        this.measureForm.controls.length.setValue(measure.length);
        this.measureForm.controls.parallelRuns.setValue(measure.parallelRuns, this.withoutEmit);
        this.isFormSyncInProgress = false;
      });
  }

  private handleFormValueChanges() {
    this.measureForm.controls.count.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((count) => {
      if (!this.isFormSyncInProgress) {
        this.takeoffMeasureFacade.countUpdated(count);
      }
      this.countChanged.emit(count);
    });

    this.measureForm.controls.length.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((length) => {
      if (!this.isFormSyncInProgress) {
        this.takeoffMeasureFacade.lengthUpdated(length);
      }
      this.lengthChanged.emit(length);
    });

    this.measureForm.controls.measureType.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((measureType: ItemMeasureType) => {
        if (!this.isFormSyncInProgress) {
          this.takeoffMeasureFacade.measureTypeSelected(measureType);
        }
      });

    this.measureForm.controls.parallelRuns.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((parallelRuns) => {
      if (!this.isFormSyncInProgress) {
        this.takeoffMeasureFacade.parallelRunsUpdated(parallelRuns);
      }
    });
  }

  private isQuantityInvalid(quantity: number | null, minQuantity: number) {
    const result = quantity === null || quantity === undefined || quantity < minQuantity;
    return result;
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
