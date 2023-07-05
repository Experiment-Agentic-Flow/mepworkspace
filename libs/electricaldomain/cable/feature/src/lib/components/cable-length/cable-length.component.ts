
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { AllowanceType, CableEntity, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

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

  public length: AbstractControl = null!;
  public shouldOverrideDesignAllowance: AbstractControl = null!;
  public overrideDesignAllowance: AbstractControl = null!;
  public overrideDesignAllowanceType: AbstractControl = null!;
  public overrideDesignAllowanceTypeString: string = "";

  public designLengthStep: number = 1;
  public overrideLengthStep: number = 1;

  public minDesignLength: number = 0;
  public maxDesignLength: number = 0;

  public minOverrideDesignAllowance: number = 0;
  public maxOverrideDesignAllowance: number = 0;

  public isValid: boolean = false;

  constructor(private builder: FormBuilder, private readonly store: Store<CableEntity>) {}

  ngOnInit(): void {
    this.overriding = this.cableLength?.shouldOverrideDesignAllowance ?? false;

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

    this.length = this.cableLengthForm.controls['length'];
    this.shouldOverrideDesignAllowance = this.cableLengthForm.controls['shouldOverrideDesignAllowance'];
    this.overrideDesignAllowance = this.cableLengthForm.controls['overrideDesignAllowance'];
    this.overrideDesignAllowanceType = this.cableLengthForm.controls['overrideDesignAllowanceType'];
    // cableLengthOptions?.overrideDesignAllowanceType?.availableOptions
    this.cableLengthOptions?.overrideDesignAllowanceType?.availableOptions.forEach(option => {
      if (option.value == this.cableLengthForm.controls['overrideDesignAllowanceType'].value){
        this.overrideDesignAllowanceTypeString = option.displayValue!;
      }
    });

    this.isValid = this.cableLengthForm.valid;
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

  public toggleOverrideDesignAllowance(): void{
    this.overriding = !this.overriding;
    if (!this.overriding) {
      this.cableLengthForm.controls['overrideDesignAllowance'].setValue(this.cableLength?.overrideDesignAllowance ?? 0);
      this.cableLengthForm.controls['overrideDesignAllowanceType'].setValue(this.cableLength?.overrideDesignAllowanceType ?? 0);
    }
  }

  public getDesignAllowance(): number {
    let overrideDesignAllowanceType: AllowanceType = this.cableLengthForm.controls['overrideDesignAllowanceType'].value as AllowanceType;


    if (overrideDesignAllowanceType == AllowanceType.Percentage){
      let multiplier: number = 1 + ((this.cableLengthForm.controls['overrideDesignAllowance'].value as number) / 100);
      console.log("Multiplier = " + multiplier);
      return this.cableLengthForm.controls['length'].value * multiplier;
    }

    return this.cableLengthForm.controls['length'].value + this.cableLengthForm.controls['overrideDesignAllowance'].value;
  }

  public getRoundedNumber(num: number): number {
    return Math.round((num + Number.EPSILON) * 1000) / 1000;
  }

  logInfo(): void{
    console.log("cableLengthForm:", this.cableLengthForm.value);
    console.log("cableLengthForm.valid:", this.cableLengthForm.valid);
    console.log("cableLengthForm:", this.cableLengthForm.root);
  }
}
