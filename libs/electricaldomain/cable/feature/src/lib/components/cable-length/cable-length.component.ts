
import { Component, OnInit, Input } from '@angular/core';
import { AllowanceType, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-cable-length',
  templateUrl: './cable-length.component.html',
  styleUrls: ['./cable-length.component.scss'],
})
export class CableLengthComponent implements OnInit {

  public overriding: boolean = false;

  @Input() cableLength: CableLength | undefined;

  @Input() cableLengthOptions: CableLengthOptions | undefined;

  public cableLengthForm: FormGroup = null!;
  public currentCableLengthFormValues: any;

  public length: number = 0.001;
  public shouldOverrideDesignAllowance: boolean = false;
  public overrideDesignAllowance: number = 0;
  public overrideDesignAllowanceType: number = 0;

  public designLengthStep: number = 1;
  public overrideLengthStep: number = 1;

  public minDesignLength: number = 0;
  public maxDesignLength: number = 0;

  public minOverrideDesignAllowance: number = 0;
  public maxOverrideDesignAllowance: number = 0;

  constructor(private builder: FormBuilder) {}

  ngOnInit(): void {
    this.overriding = this.cableLength?.shouldOverrideDesignAllowance ?? false;

    this.length = this.cableLength?.length ?? 0.01;
    this.overrideDesignAllowance =  this.cableLength?.overrideDesignAllowance ?? 0;
    this.overrideDesignAllowanceType = this.cableLength?.overrideDesignAllowanceType ?? AllowanceType.Meters;
    this.shouldOverrideDesignAllowance = this.cableLength?.shouldOverrideDesignAllowance ?? false;

    this.designLengthStep = Math.pow(10, ((this.cableLengthOptions?.length?.decimalPlaces ?? 0) * -1));
    console.log('%cdesignLengthStep = ' + this.designLengthStep, 'background: black; color: orange');

    this.overrideLengthStep = Math.pow(10, ((this.cableLengthOptions?.overrideDesignAllowance?.decimalPlaces ?? 0) * -1));
    console.log('%coverrideLengthStep = ' + this.overrideLengthStep, 'background: black; color: LightBlue');

    this.minDesignLength =
      (this.cableLengthOptions?.length?.minValue ?? 0) +
      ((this.cableLengthOptions?.length?.minValueInclusive ?? true) ? 0 : this.designLengthStep);
    console.log('%cminLength = ' + this.minDesignLength, 'background: black; color: orange');

    this.maxDesignLength = 
      (this.cableLengthOptions?.length?.maxValue ?? Number.MAX_VALUE) -
      ((this.cableLengthOptions?.length?.maxValueInclusive ?? true) ? 0 : this.designLengthStep);
    console.log('%cmaxLength = ' + this.maxDesignLength, 'background: black; color: LightBlue');

    this.minOverrideDesignAllowance =
      (this.cableLengthOptions?.overrideDesignAllowance?.minValue ?? 0) +
      ((this.cableLengthOptions?.overrideDesignAllowance?.minValueInclusive ?? true) ? 0 : this.overrideLengthStep);
    console.log('%cminOverrideDesignAllowance = ' + this.minOverrideDesignAllowance, 'background: black; color: orange');

    this.maxOverrideDesignAllowance =
      (this.cableLengthOptions?.overrideDesignAllowance?.maxValue ?? Number.MAX_VALUE) -
      ((this.cableLengthOptions?.overrideDesignAllowance?.maxValueInclusive ?? true) ? 0 : this.overrideLengthStep);
    console.log('%cmaxOverrideDesignAllowance = ' + this.maxOverrideDesignAllowance, 'background: black; color: LightBlue');

    this.cableLengthForm = this.buildForm();

    if (this.cableLengthOptions?.shouldOverrideDesignAllowance?.available === false){
      this.cableLengthForm.controls['shouldOverrideDesignAllowance'].disable();
    }

    this.cableLengthForm.valueChanges.subscribe(currentValues => {
      this.currentCableLengthFormValues = currentValues;
      // console.log('currentValues', this.currentCableLengthFormValues);
      this.length = currentValues.length;
      this.shouldOverrideDesignAllowance = currentValues.shouldOverrideDesignAllowance;
      this.overrideDesignAllowance = currentValues.overrideDesignAllowance;
      this.overrideDesignAllowanceType = currentValues.overrideDesignAllowanceType;
    });
  }

  private buildForm(): FormGroup {
    return this.builder.group({
      length: [
        this.cableLength?.length ?? this.designLengthStep,
        [Validators.required, Validators.min(this.minDesignLength), Validators.max(this.maxDesignLength )],
      ],
      shouldOverrideDesignAllowance: this.cableLength?.shouldOverrideDesignAllowance ?? false,
      overrideDesignAllowance: [
        this.cableLength?.overrideDesignAllowance ?? this.overrideLengthStep,
        [Validators.required, Validators.min(this.minOverrideDesignAllowance), Validators.max(this.maxOverrideDesignAllowance)],
      ],
      overrideDesignAllowanceType: this.cableLength?.overrideDesignAllowanceType ?? AllowanceType.Meters
    })
  }

  public toggleOverrideDesignAllowance(): void {
    this.overriding = !this.overriding;
    if (!this.overriding) {
      this.cableLengthForm.controls['overrideDesignAllowance'].setValue(0);
      this.cableLengthForm.controls['overrideDesignAllowanceType'].setValue(AllowanceType.Meters);
    }
  }

  public getDesignAllowance(): number {
    console.log('overrideDesignAllowance', this.overrideDesignAllowance);
    return this.getRoundedNumber(
      this.overrideDesignAllowance,
      (this.cableLengthOptions?.overrideDesignAllowance?.decimalPlaces ?? 0)
    );
  }

  public getTotalLength(): number {

    let overrideDesignAllowanceType: AllowanceType = this.overrideDesignAllowanceType as AllowanceType;
    console.log('length', this.length);

    if (overrideDesignAllowanceType == AllowanceType.Percentage){
      let multiplier: number = 1 + ((this.overrideDesignAllowance) / 100);
      console.log("Multiplier = " + multiplier);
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

  logInfo(): void{
    console.log("cableLengthForm.value:", this.cableLengthForm.value);
    console.log("cableLengthForm.valid:", this.cableLengthForm.valid);
    console.log("cableLengthForm.root:", this.cableLengthForm.root);
  }
}
