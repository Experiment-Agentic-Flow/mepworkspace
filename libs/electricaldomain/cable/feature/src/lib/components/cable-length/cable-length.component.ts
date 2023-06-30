
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { SelectionOptions, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';


@Component({
  selector: 'mep-cable-length',
  templateUrl: './cable-length.component.html',
  styleUrls: ['./cable-length.component.scss'],
})
export class CableLengthComponent implements OnInit {

  public overriding: boolean = true;

  public OverrideDesignAllowanceTypes: OverrideDesignAllowanceType[] = [
    { name: "%", value: "not ngrx - %" },
    { name: "m", value: "not ngrx - m" }
  ];

  @Input() cableLength: CableLength | undefined;

  @Input() cableLengthOptions: CableLengthOptions | undefined = undefined;

  @Output() isValid = new EventEmitter();

  public designLengthStep: number = 1;
  public overrideLengthStep: number = 1;

  isValidCableLength : boolean;

  constructor(private readonly store: Store<CableEntity>) {
    this.isValidCableLength = true;
  }

  ngOnInit(): void {
    this.designLengthStep = Math.pow(10, ((this.cableLengthOptions?.length?.decimalPlaces ?? 0) * -1));
    this.overrideLengthStep = Math.pow(10, ((this.cableLengthOptions?.overrideDesignAllowance?.decimalPlaces ?? 0) * -1));
    console.log('%cdesignLengthStep = ' + this.designLengthStep, 'background: black; color: LightBlue');
    // this.isValidCableLength = this.isPhasePresentInPhaseOptions();

    // // Update the isValid output
    // this.isValid.emit(this.isValidCableLength);
  }
}

interface OverrideDesignAllowanceType {
  name: string;
  value: string;
}
