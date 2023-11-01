import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SelectionOptions, PhaseConductorSizingMode } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, setPhaseConductorSizingMode } from '@hcworkspace/electricaldomain/supply/data-access';
import { MatLegacyRadioChange as MatRadioChange } from '@angular/material/legacy-radio';

@Component({
  selector: 'mep-supply-phase-conductor-sizing',
  templateUrl: './supply-phase-conductor-sizing.component.html',
  styleUrls: ['./supply-phase-conductor-sizing.component.scss', '../supply/supply.component.scss'],
})
export class SupplyPhaseConductorSizingComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    this.isValidPhaseConductorSizingMode = true;
  }

  @Input() phaseConductorSizingMode: PhaseConductorSizingMode | undefined

  @Input() phaseConductorSizingModeOptions: SelectionOptions<PhaseConductorSizingMode> | undefined;

  @Output() isValid = new EventEmitter();

  isValidPhaseConductorSizingMode : boolean;

  ngOnInit(): void {
    this.isValidPhaseConductorSizingMode = this.isPhaseConductorSizingModePresentInPhaseConductorSizingModeOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidPhaseConductorSizingMode);
  }

  isPhaseConductorSizingModePresentInPhaseConductorSizingModeOptions(): boolean {
    return this.phaseConductorSizingModeOptions?.availableOptions.some(phaseConductorSizingModeOption => phaseConductorSizingModeOption.value === this.phaseConductorSizingMode)!;
  }

  phaseConductorSizingModeValidationError(): string {
    var phaseConductorSizingModeValidationError = "The " + PhaseConductorSizingMode[this.phaseConductorSizingMode!] + " phase conductor sizing mode is not present in the list of available phase conductor sizing mode options (";

    this.phaseConductorSizingModeOptions?.availableOptions.forEach((phaseConductorSizingModeOption) => {
      phaseConductorSizingModeValidationError += PhaseConductorSizingMode[phaseConductorSizingModeOption.value!] + ", "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available phase conductor sizing mode option)
    phaseConductorSizingModeValidationError = phaseConductorSizingModeValidationError.slice(0,-2);
    phaseConductorSizingModeValidationError += ")."

    return phaseConductorSizingModeValidationError;
  }

  onUpdatePhaseConductorSizingMode(event: MatRadioChange ): void {
    console.log("Entered the onUpdatePhaseConductorSizingMode");
    console.log("event.value: " + event.value);

    this.phaseConductorSizingMode = event.value;

    console.log("Called the \"setPhaseConductorSizingMode\" action");
    this.store.dispatch(setPhaseConductorSizingMode({phaseConductorSizingMode: this.phaseConductorSizingMode!}));

    this.isValidPhaseConductorSizingMode = this.isPhaseConductorSizingModePresentInPhaseConductorSizingModeOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidPhaseConductorSizingMode);
  }
}