import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SelectionOptions, SystemEarthing, TtEarthingSettings } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, setSystemEarthing, setProtectiveEquipotentialBonding } from '@hcworkspace/electricaldomain/supply/data-access';
import { MatLegacyRadioChange as MatRadioChange } from '@angular/material/legacy-radio';

@Component({
  selector: 'mep-supply-system',
  templateUrl: './supply-system.component.html',
  styleUrls: ['./supply-system.component.scss', '../supply/supply.component.scss'],
})
export class SupplySystemComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    this.isValidSystemEarthing = true;
  }

  @Input() systemEarthing: SystemEarthing | undefined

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

    console.log("Called the \"setSystemEarthing\" action");
    this.store.dispatch(setSystemEarthing({systemEarthing: this.systemEarthing!}));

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
    var systemEarthingValidationError = "The " + SystemEarthing[this.systemEarthing!] + " system earthing is not present in the list of available system earthing options (";

    this.systemEarthingOptions?.availableOptions.forEach((systemEarthingOption) => {
      systemEarthingValidationError += SystemEarthing[systemEarthingOption.value!] + ", "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available system earthing option)
    systemEarthingValidationError = systemEarthingValidationError.slice(0,-2);
    systemEarthingValidationError += ")."

    return systemEarthingValidationError;
  }

  onUpdateProtectiveEquipotentialBonding(): void {
    console.log("Entered the onUpdateProtectiveEquipotentialBonding");

    console.log("this.ttEarthingSettings!.protectiveEquipotentialBonding: " + this.ttEarthingSettings!.protectiveEquipotentialBonding);

    console.log("Called the \"setProtectiveEquipotentialBonding\" action");
    this.store.dispatch(setProtectiveEquipotentialBonding({protectiveEquipotentialBonding: this.ttEarthingSettings!.protectiveEquipotentialBonding}));
  }
}