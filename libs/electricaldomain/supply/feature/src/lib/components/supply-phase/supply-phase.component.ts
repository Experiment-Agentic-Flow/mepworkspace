import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SupplyEntity, update3PhaseVoltage } from '@hcworkspace/electricaldomain/supply/data-access';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyComponent } from "../supply/supply.component";

@Component({
  selector: 'mep-supply-phase',
  templateUrl: './supply-phase.component.html',
  styleUrls: ['./supply-phase.component.scss', '../supply/supply.component.scss'],
})
export class SupplyPhaseComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    this.isValidPhase = true;
    this.isValidVoltage = true;
  }

  @Input() phase: number | undefined;
  @Output() changePhase = new EventEmitter();

  @Input() phaseOptions: SelectionOptions<number> | undefined;

  @Input() isValidVoltage: boolean;

  @Input() nominalSinglePhaseVoltage: number | undefined;

  @Output() isValid = new EventEmitter();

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

    // Update the phase output
    this.changePhase.emit(this.phase)

    this.isValidPhase = this.isPhasePresentInPhaseOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidPhase);

    if(SupplyComponent.isThreePhase(this.phase!) && this.nominalSinglePhaseVoltage !== undefined){
      console.log("Called the \"update3PhaseVoltage\" service");
      this.store.dispatch(update3PhaseVoltage({voltage: this.nominalSinglePhaseVoltage}));
    }
  }

  phaseValidationError(): string {
    var phaseValidationError = "The " + this.phase + " phase is not present in the list of available phases (";

    this.phaseOptions?.availableOptions.forEach((phaseOption) => {
      phaseValidationError += phaseOption.value + ", "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available phase Option)
    phaseValidationError = phaseValidationError.slice(0,-2);
    phaseValidationError += ")."

    return phaseValidationError;
  }

  isThreePhase(): boolean {
    // Phase correspondence: L1 -> 1, L2 -> 2, L3 -> 3, L123 -> 4. Thus, if phase is 4 then it is three phase.
    return this.phase === 4
  }
}