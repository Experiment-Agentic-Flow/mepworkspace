import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SupplyEntity, ViewSupply, setPhase } from '@hcworkspace/electricaldomain/supply/data-access';
import { SelectionOptions, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-supply-phase',
  templateUrl: './supply-phase.component.html',
  styleUrls: ['./supply-phase.component.scss', '../supply/supply.component.scss'],
})
export class SupplyPhaseComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>, route: ActivatedRoute) {
    this.supplyId = route.snapshot.paramMap.get('supplyId') ?? '';
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';

    this.isValidPhase = true;
  }

  @Input() supply: ViewSupply | undefined;

  @Input() phaseOptions: SelectionOptions<Phase> | undefined;

  @Output() isValid = new EventEmitter();

  readonly supplyId: string;
  readonly projectId: string;

  isValidPhase : boolean;

  ngOnInit(): void {
    this.isValidPhase = this.isPhasePresentInPhaseOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidPhase);
  }

  isPhasePresentInPhaseOptions(): boolean {
    return this.phaseOptions?.availableOptions.some(phaseOption => phaseOption.value === this.supply!.phase)!;
  }

  onUpdatePhase(): void {
    console.log("Entered the \"onUpdatePhase\" function");

    console.log("Called the \"setPhase\" action");
    this.store.dispatch(setPhase({projectId: this.projectId, supplyId: this.supplyId, viewSupply: this.supply!}));
    
    this.isValidPhase = this.isPhasePresentInPhaseOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidPhase);
  }

  phaseValidationError(): string {
    var phaseValidationError = "The " + Phase[this.supply!.phase!] + " phase is not present in the list of available phases (";

    this.phaseOptions?.availableOptions.forEach((phaseOption) => {
      phaseValidationError += Phase[phaseOption.value!] + ", "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available phase Option)
    phaseValidationError = phaseValidationError.slice(0,-2);
    phaseValidationError += ")."

    return phaseValidationError;
  }
}