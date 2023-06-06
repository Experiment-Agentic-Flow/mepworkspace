import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SupplyEntity, setPhase } from '@hcworkspace/electricaldomain/supply/data-access';
import { SelectionOptions, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-supply-phase',
  templateUrl: './supply-phase.component.html',
  styleUrls: ['./supply-phase.component.scss', '../supply/supply.component.scss'],
})
export class SupplyPhaseComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    this.isValidPhase = true;
  }

  @Input() phase: Phase | undefined;

  @Input() phaseOptions: SelectionOptions<Phase> | undefined;

  @Output() isValid = new EventEmitter();
  @Output() isPhaseChanged = new EventEmitter();

  isValidPhase : boolean;

  ngOnInit(): void {
    this.isValidPhase = this.isPhasePresentInPhaseOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidPhase);
  }

  isPhasePresentInPhaseOptions(): boolean {
    return this.phaseOptions?.availableOptions.some(phaseOption => phaseOption.value === this.phase)!;
  }

  onUpdatePhase(): void {
    console.log("Entered the \"onUpdatePhase\" function");

    console.log("Called the \"setPhase\" action");
    this.store.dispatch(setPhase({phase: this.phase!}));
    
    this.isValidPhase = this.isPhasePresentInPhaseOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidPhase);
    this.isPhaseChanged.emit(this.isValidPhase);
  }

  phaseValidationError(): string {
    var phaseValidationError = "The " + Phase[this.phase!] + " phase is not present in the list of available phases (";

    this.phaseOptions?.availableOptions.forEach((phaseOption) => {
      phaseValidationError += Phase[phaseOption.value!] + ", "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available phase option)
    phaseValidationError = phaseValidationError.slice(0,-2);
    phaseValidationError += ")."

    return phaseValidationError;
  }
}