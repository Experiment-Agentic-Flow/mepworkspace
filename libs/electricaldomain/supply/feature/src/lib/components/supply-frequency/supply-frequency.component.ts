import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, setFrequency } from '@hcworkspace/electricaldomain/supply/data-access';

@Component({
  selector: 'mep-supply-frequency',
  templateUrl: './supply-frequency.component.html',
  styleUrls: ['./supply-frequency.component.scss', '../supply/supply.component.scss'],
})
export class SupplyFrequencyComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    this.isValidFrequency = true;
  }

  @Input() frequency: number | undefined;

  @Input() frequencyOptions: SelectionOptions<number> | undefined;

  @Output() isValid = new EventEmitter();

  isValidFrequency : boolean;

  ngOnInit(): void {
    this.isValidFrequency = this.isFrequencyPresentInFrequencyOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidFrequency);
  }

  isFrequencyPresentInFrequencyOptions(): boolean {
    return this.frequencyOptions?.availableOptions.some(frequencyOption => frequencyOption.value === this.frequency)!;
  }

  onUpdateFrequency(): void {
    console.log("Entered the \"onUpdateFrequency\" function");

    console.log("Called the \"setFrequency\" action");
    this.store.dispatch(setFrequency({frequency: this.frequency!}));

    this.isValidFrequency = this.isFrequencyPresentInFrequencyOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidFrequency);
  }

  frequencyValidationError(): string {
    var frequencyValidationError = "The " + this.frequency + " Hz frequency is not present in the list of available frequencies (";

    this.frequencyOptions?.availableOptions.forEach((frequencyOption) => {
      frequencyValidationError += frequencyOption.value + " Hz, "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available frequency Option)
    frequencyValidationError = frequencyValidationError.slice(0,-2);
    frequencyValidationError += ")."

    return frequencyValidationError;
  }
}