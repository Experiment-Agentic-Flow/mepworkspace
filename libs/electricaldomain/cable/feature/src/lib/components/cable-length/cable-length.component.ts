
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { AllowanceType, CableEntity, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { setCableLength } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
	selector: 'mep-cable-length',
  templateUrl: './cable-length.component.html',
  styleUrls: ['./cable-length.component.scss'],
  standalone: false
})
export class CableLengthComponent implements OnInit, OnDestroy {

  @Input() storedCableLength: CableLength | undefined;

  @Input() cableLengthOptions: CableLengthOptions | undefined;

  public cableLengthForm: FormGroup = null!;

  public get valid(): boolean {
    return this.cableLengthForm?.valid ?? false;
  }

  public get length(): number {
    return this.cableLengthForm.controls['length'].value;
  }
  public set length(theLength: number) {
    this.cableLengthForm.controls['length'].setValue(theLength);
  }

  public get shouldOverrideDesignAllowance(): boolean {
    return this.cableLengthForm.controls['shouldOverrideDesignAllowance'].value;
  }
  public set shouldOverrideDesignAllowance(theLength: boolean) {
    this.cableLengthForm.controls['shouldOverrideDesignAllowance'].setValue(theLength);
  }

  public get overrideDesignAllowance(): number {
    return this.cableLengthForm.controls['overrideDesignAllowance'].value;
  }
  public set overrideDesignAllowance(theLength: number) {
    this.cableLengthForm.controls['overrideDesignAllowance'].setValue(theLength);
  }

  public get overrideDesignAllowanceType(): number {
    return this.cableLengthForm.controls['overrideDesignAllowanceType'].value;
  }
  public set overrideDesignAllowanceType(theLength: number) {
    this.cableLengthForm.controls['overrideDesignAllowanceType'].setValue(theLength);
  }

  public get currentCableLength(): CableLength {
    return {
      length: this.length,
      shouldOverrideDesignAllowance: this.shouldOverrideDesignAllowance,
      overrideDesignAllowance: this.overrideDesignAllowance,
      overrideDesignAllowanceType: +this.overrideDesignAllowanceType,
      distance: 0
    }
  }
  
  public designLengthStep: number = 1;
  public overrideLengthStep: number = 1;

  public minDesignLength: number = 0;
  public maxDesignLength: number = 0;

  public minOverrideDesignAllowance: number = 0;
  public maxOverrideDesignAllowance: number = 0;

  private lengthChanges: Subscription | undefined;
  private overrideDesignAllowanceChanges: Subscription | undefined;

  constructor(private readonly store: Store<CableEntity>, private builder: FormBuilder) {}

  ngOnInit(): void {
    this.DetermineInputStepSizes();

    this.DetermineMinAndMaxRanges();

    this.buildForm();

    if (this.cableLengthOptions?.shouldOverrideDesignAllowance?.available === false){
      this.cableLengthForm.controls['shouldOverrideDesignAllowance'].disable();
    }

    this.DetectChanges();
  }

  private DetectChanges() {
    this.lengthChanges =
      this.cableLengthForm.controls['length'].valueChanges.subscribe(value => {
        let roundedValue = this.getFloor(value, (this.cableLengthOptions?.length?.decimalPlaces ?? 0));
        if ((roundedValue != value) && (value > 0)) { this.length = roundedValue; }
      });

    this.overrideDesignAllowanceChanges =
      this.cableLengthForm.controls['overrideDesignAllowance'].valueChanges.subscribe(value => {
        let roundedValue = this.getFloor(value, (this.cableLengthOptions?.overrideDesignAllowance?.decimalPlaces ?? 0));
        if ((roundedValue != value) && (value > 0)) { this.overrideDesignAllowance = roundedValue; }
      });
  }

  private DetermineInputStepSizes(): void {
    this.designLengthStep = Math.pow(10, ((this.cableLengthOptions?.length?.decimalPlaces ?? 0) * -1));
    // console.log('%cdesignLengthStep: ' + this.designLengthStep, 'background: black; color: orange');

    this.overrideLengthStep = Math.pow(10, ((this.cableLengthOptions?.overrideDesignAllowance?.decimalPlaces ?? 0) * -1));
    // console.log('%coverrideLengthStep: ' + this.overrideLengthStep, 'background: black; color: LightBlue');
  }

  private DetermineMinAndMaxRanges(): void {
    this.minDesignLength =
      (this.cableLengthOptions?.length?.minValue ?? 0) +
      ((this.cableLengthOptions?.length?.minValueInclusive ?? true) ? 0 : this.designLengthStep);
    // console.log('%cminLength: ' + this.minDesignLength, 'background: black; color: orange');

    this.maxDesignLength =
      (this.cableLengthOptions?.length?.maxValue ?? Number.MAX_VALUE) -
      ((this.cableLengthOptions?.length?.maxValueInclusive ?? true) ? 0 : this.designLengthStep);
    // console.log('%cmaxLength: ' + this.maxDesignLength, 'background: black; color: LightBlue');

    this.minOverrideDesignAllowance =
      (this.cableLengthOptions?.overrideDesignAllowance?.minValue ?? 0) +
      ((this.cableLengthOptions?.overrideDesignAllowance?.minValueInclusive ?? true) ? 0 : this.overrideLengthStep);
    // console.log('%cminOverrideDesignAllowance: ' + this.minOverrideDesignAllowance, 'background: black; color: orange');

    this.maxOverrideDesignAllowance =
      (this.cableLengthOptions?.overrideDesignAllowance?.maxValue ?? Number.MAX_VALUE) -
      ((this.cableLengthOptions?.overrideDesignAllowance?.maxValueInclusive ?? true) ? 0 : this.overrideLengthStep);
    // console.log('%cmaxOverrideDesignAllowance: ' + this.maxOverrideDesignAllowance, 'background: black; color: LightBlue');
  }

  private buildForm(): void {
    this.cableLengthForm = this.builder.group({
      length: [
        this.storedCableLength?.length ?? this.designLengthStep,
        [Validators.required, Validators.min(this.minDesignLength), Validators.max(this.maxDesignLength )],
      ],
      shouldOverrideDesignAllowance: this.storedCableLength?.shouldOverrideDesignAllowance ?? false,
      overrideDesignAllowance: [
        this.storedCableLength?.overrideDesignAllowance ?? this.overrideLengthStep,
        [Validators.required, Validators.min(this.minOverrideDesignAllowance), Validators.max(this.maxOverrideDesignAllowance)],
      ],
      overrideDesignAllowanceType: this.storedCableLength?.overrideDesignAllowanceType ?? AllowanceType.Meters
    })
  }

  public getDesignAllowance(): number {
    // console.log('overrideDesignAllowance', this.overrideDesignAllowance);

    if (!this.shouldOverrideDesignAllowance) { return 0; }

    let allowance: number = this.overrideDesignAllowance;

    if (this.overrideDesignAllowanceType == AllowanceType.Percentage) {
      allowance = this.length * (allowance / 100);
    }

    return this.getRoundedNumber(
      allowance,
      (this.cableLengthOptions?.overrideDesignAllowance?.decimalPlaces ?? 0)
    );
}

  public getTotalLength(): number {

    if (!this.shouldOverrideDesignAllowance) {
      return this.getRoundedNumber(
        this.length,
        (this.cableLengthOptions?.length?.decimalPlaces ?? 0)
      );
    }

    if (this.overrideDesignAllowanceType == AllowanceType.Percentage){
      let multiplier: number = 1 + ((this.overrideDesignAllowance) / 100);
      return this.getRoundedNumber(
        this.length * multiplier,
        (this.cableLengthOptions?.length?.decimalPlaces ?? 0)
      );
    }

    return this.getRoundedNumber(
      this.length + this.overrideDesignAllowance,
      (this.cableLengthOptions?.length?.decimalPlaces ?? 0)
    );
}

public getRoundedNumber(num: number, decimalPlaces: number): number {
  let roundingFactor = Math.pow(10, decimalPlaces);
  return Math.round((num + Number.EPSILON) * roundingFactor) / roundingFactor;
}

public getFloor(num: number, decimalPlaces: number): number {
  let roundingFactor = Math.pow(10, decimalPlaces);
  return Math.floor(num * roundingFactor) / roundingFactor;
}

public OnFocusOut() {
  if (this.cableLengthForm.valid && this.cableLengthForm.dirty) {
    this.store.dispatch(setCableLength({ cableLength: this.currentCableLength }));
    // console.log('setCableLength dispatched', this.currentCableLength);
  }
}

public logInfo(): void{
    console.log("cableLengthForm.value", this.cableLengthForm.value);
    console.log("cableLengthForm.valid", this.cableLengthForm.valid);
    console.log("cableLengthForm.root", this.cableLengthForm.root);
  }

  ngOnDestroy(): void {
    this.lengthChanges?.unsubscribe();
    this.overrideDesignAllowanceChanges?.unsubscribe();
  }
}

