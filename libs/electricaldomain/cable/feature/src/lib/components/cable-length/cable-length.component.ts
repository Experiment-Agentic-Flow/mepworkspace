
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { SelectionOptions, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { JsonPipe } from '@angular/common';


@Component({
  selector: 'mep-cable-length',
  templateUrl: './cable-length.component.html',
  styleUrls: ['./cable-length.component.scss'],
})
export class CableLengthComponent implements OnInit {

  public overriding: boolean = false;

  public OverrideDesignAllowanceTypes: OverrideDesignAllowanceType[] = [
    { name: "%", value: "not ngrx - %" },
    { name: "m", value: "not ngrx - m" }
  ];

  @Input() cableLength: CableLength | undefined;

  @Input() cableLengthOptions: CableLengthOptions | undefined = undefined;

  @Output() isValid = new EventEmitter();

  cableLengthForm: FormGroup = null!;

  public designLengthStep: number = 1;
  public overrideLengthStep: number = 1;

  public minDesignLength: number = 0;
  public maxDesignLength: number = 0;

  public minOverrideDesignAllowance: number = 0;
  public maxOverrideDesignAllowance: number = 0;

  public canOverrideDesignAllowance: boolean = false;

  isValidCableLength : boolean;

  constructor(private builder: FormBuilder, private readonly store: Store<CableEntity>) {

    this.isValidCableLength = true;
  }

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

    // this.canOverrideDesignAllowance =
    //   (this.cableLengthOptions?.shouldOverrideDesignAllowance?.available ?? false);
    // console.log('%ccanOverrideDesignAllowance = ' + this.canOverrideDesignAllowance, 'background: black; color: lightpink');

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
    // this.isValidCableLength = this.isPhasePresentInPhaseOptions();
    // // Update the isValid output
    // this.isValid.emit(this.isValidCableLength);
  }

  private buildForm(): FormGroup {
    return this.builder.group({
      length: [
        this.cableLength?.length ?? this.designLengthStep,
        [Validators.min(this.minDesignLength), Validators.max(this.maxDesignLength ), ],
      ],
      shouldOverrideDesignAllowance: this.cableLength?.shouldOverrideDesignAllowance ?? false,
      overrideDesignAllowance: [
        this.cableLength?.overrideDesignAllowance ?? this.overrideLengthStep,
        [Validators.min(this.minOverrideDesignAllowance), Validators.max(this.maxOverrideDesignAllowance)],
      ],
    })
  }

  public toggleOverrideDesignAllowance(): void{
    this.overriding = !this.overriding;
  }

  myPostIt(): void{
    // console.log("cableLengthForm:", this.cableLengthForm.value);
    console.log("cableLengthForm:", this.cableLengthForm.root);
    console.log("cableLengthForm.valid:", this.cableLengthForm.valid);
  }
}

interface OverrideDesignAllowanceType {
  name: string;
  value: string;
}
