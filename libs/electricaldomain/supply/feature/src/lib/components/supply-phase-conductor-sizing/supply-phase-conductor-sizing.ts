import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SelectionOptions, PhaseConductorSizingMode } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, SupplyFacade, setPhaseConductorSizingMode } from '@hcworkspace/electricaldomain/supply/data-access';
import { MatRadioChange } from '@angular/material/radio';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'mep-supply-phase-conductor-sizing-sd',
  templateUrl: './supply-phase-conductor-sizing.html',
  standalone: true,
  imports: [CommonModule, FormsModule, MatChipsModule],
  styleUrls: ['./supply-phase-conductor-sizing.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class SupplyPhaseConductorSizingComponentSd implements OnInit {
  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {
    this.isValidPhaseConductorSizingMode = true;
  }

  phaseConductorSizingMode: PhaseConductorSizingMode | undefined

  phaseConductorSizingModeOptions: SelectionOptions<PhaseConductorSizingMode> | undefined;

  //@Output() isValid = new EventEmitter();

  isValidPhaseConductorSizingMode : boolean;

  ngOnInit(): void {

    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => {
        this.phaseConductorSizingMode = supply?.phaseConductorSizingMode ?? PhaseConductorSizingMode.CurrentCapacity
      });

      this.supplyFacade.fetchedPhaseConductorSizingModeOptions$.pipe().subscribe(opts => this.phaseConductorSizingModeOptions = opts);

    this.isValidPhaseConductorSizingMode = this.isPhaseCondSizePresentInOptions();

    // Update the isValid output
    //this.isValid.emit(this.isValidPhaseConductorSizingMode);
  }

  isPhaseCondSizePresentInOptions(): boolean {
    return this.phaseConductorSizingModeOptions?.availableOptions.some(phaseConductorSizingModeOption => phaseConductorSizingModeOption.value === this.phaseConductorSizingMode)!;
  }

//   phaseConductorSizingModeValidationError(): string {
//     var phaseConductorSizingModeValidationError = "The " + PhaseConductorSizingMode[this.phaseConductorSizingMode!] + " phase conductor sizing mode is not present in the list of available phase conductor sizing mode options (";

//     this.phaseConductorSizingModeOptions?.availableOptions.forEach((phaseConductorSizingModeOption) => {
//       phaseConductorSizingModeValidationError += PhaseConductorSizingMode[phaseConductorSizingModeOption.value!] + ", "
//     });

//     // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available phase conductor sizing mode option)
//     phaseConductorSizingModeValidationError = phaseConductorSizingModeValidationError.slice(0,-2);
//     phaseConductorSizingModeValidationError += ")."

//     return phaseConductorSizingModeValidationError;
//   }

  onUpdatePhaseConductorSizingMode(value: PhaseConductorSizingMode ): void {
    console.log("Entered the onUpdatePhaseConductorSizingMode");

    this.phaseConductorSizingMode = value;

    console.log("Called the \"setPhaseConductorSizingMode\" action");
    this.store.dispatch(setPhaseConductorSizingMode({phaseConductorSizingMode: this.phaseConductorSizingMode!}));

    this.isValidPhaseConductorSizingMode = this.isPhaseCondSizePresentInOptions();

    // Update the isValid output
    //this.isValid.emit(this.isValidPhaseConductorSizingMode);
  }
}