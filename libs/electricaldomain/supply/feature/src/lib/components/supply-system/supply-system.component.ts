import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SelectionOptions, SystemEarthing } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, ViewSupply, setSystemEarthing, setProtectiveEquipotentialBonding } from '@hcworkspace/electricaldomain/supply/data-access';
import { ActivatedRoute } from '@angular/router';
import { MatRadioChange } from '@angular/material/radio';

@Component({
  selector: 'mep-supply-system',
  templateUrl: './supply-system.component.html',
  styleUrls: ['./supply-system.component.scss', '../supply/supply.component.scss'],
})
export class SupplySystemComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>, route: ActivatedRoute) {
    this.supplyId = route.snapshot.paramMap.get('supplyId') ?? '';
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';

    this.isValidSystemEarthing = true;
  }

  @Input() supply: ViewSupply | undefined;

  @Input() systemEarthingOptions: SelectionOptions<SystemEarthing> | undefined;

  @Output() isValid = new EventEmitter();

  readonly supplyId: string;
  readonly projectId: string;

  isValidSystemEarthing : boolean;

  ngOnInit(): void {
    this.isValidSystemEarthing = this.isSystemEarthingPresentInSystemEarthingOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidSystemEarthing);
  }

  isSystemEarthingPresentInSystemEarthingOptions(): boolean {
    return this.systemEarthingOptions?.availableOptions.some(systemEarthingOption => systemEarthingOption.value === this.supply!.systemEarthing)!;
  }

  onUpdateSystemEarthing(event: MatRadioChange ): void {
    console.log("Entered the onUpdateSystemEarthing");
    console.log("event.value: " + event.value);

    this.supply!.systemEarthing = event.value;

    console.log("Called the \"setSystemEarthing\" action");
    this.store.dispatch(setSystemEarthing({projectId: this.projectId, supplyId: this.supplyId, viewSupply: this.supply!}));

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
    var systemEarthingValidationError = "The " + SystemEarthing[this.supply!.systemEarthing!] + " System Earthing is not present in the list of available System Earthing  Options (";

    this.systemEarthingOptions?.availableOptions.forEach((systemEarthingOption) => {
      systemEarthingValidationError += SystemEarthing[systemEarthingOption.value!] + ", "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available frequency Option)
    systemEarthingValidationError = systemEarthingValidationError.slice(0,-2);
    systemEarthingValidationError += ")."

    return systemEarthingValidationError;
  }

  onUpdateProtectiveEquipotentialBonding(): void {
    console.log("Entered the onUpdateProtectiveEquipotentialBonding");

    console.log("this.supply!.ttEarthingSettings!.protectiveEquipotentialBonding: " + this.supply!.ttEarthingSettings!.protectiveEquipotentialBonding);

    console.log("Called the \"setProtectiveEquipotentialBonding\" action");
    this.store.dispatch(setProtectiveEquipotentialBonding({projectId: this.projectId, supplyId: this.supplyId, viewSupply: this.supply!}));
  }
}