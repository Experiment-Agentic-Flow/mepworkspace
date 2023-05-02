import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SelectionOptions, SystemEarthing, TtEarthingSettings } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { MatRadioChange } from '@angular/material/radio';

@Component({
  selector: 'mep-supply-system',
  templateUrl: './supply-system.component.html',
  styleUrls: ['./supply-system.component.scss', '../supply/supply.component.scss'],
})
export class SupplySystemComponent implements OnInit {
  constructor() {
    this.isValidSystemEarthing = true;
  }

  @Input() systemEarthing: SystemEarthing | undefined
  @Output() changeSystemEarthing = new EventEmitter();

  @Input() systemEarthingOptions: SelectionOptions<SystemEarthing> | undefined;

  @Input() ttEarthingSettings: TtEarthingSettings | undefined;

  @Output() isValid = new EventEmitter();

  isValidSystemEarthing : boolean;

  ngOnInit(): void {
    this.isValidSystemEarthing = this.isSystemEarthingPresentInSystemEarthingOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidSystemEarthing);
  }

  isSystemEarthingPresentInSystemEarthingOptions(): boolean {
    return this.systemEarthingOptions?.availableOptions.some(systemEarthingOption => systemEarthingOption.value === this.systemEarthing)!;
  }

  onUpdateSystemEarthing(event: MatRadioChange ): void {
    console.log("Entered the onUpdateSystemEarthing");
    console.log("event.value: " + event.value);

    this.systemEarthing = event.value;

    // Update the System Earthing output
    this.changeSystemEarthing.emit(this.systemEarthing);

    this.isValidSystemEarthing = this.isSystemEarthingPresentInSystemEarthingOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidSystemEarthing);
  }

  enableProtectiveEquipotentialBonding(systemEarthing: SystemEarthing){
    // System Earthing correspondence: Unspecified -> 0, Tn -> 1, Tt -> 2
    // The Protective Equipotential Bonding is enabled only when using the TT system earthing
    return SystemEarthing[systemEarthing] === "Tt";
  }

  systemEarthingValidationError(): string {
    var systemEarthingValidationError = "The " + SystemEarthing[this.systemEarthing!] + " System Earthing is not present in the list of available System Earthing  Options (";

    this.systemEarthingOptions?.availableOptions.forEach((systemEarthingOption) => {
      systemEarthingValidationError += SystemEarthing[systemEarthingOption.value!] + ", "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available frequency Option)
    systemEarthingValidationError = systemEarthingValidationError.slice(0,-2);
    systemEarthingValidationError += ")."

    return systemEarthingValidationError;
  }
}