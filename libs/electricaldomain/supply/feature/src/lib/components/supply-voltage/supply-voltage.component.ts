import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { set1PhaseVoltage, set3PhaseVoltage, SupplyEntity, SupplyFacade, ViewSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoDirective } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { isNumberValid } from "../../../../../../common/data-access/src/lib/common.functions";
import { NumberOptions } from "../../../../../../common/data-access/src/lib/common.models";

@Component({
  selector: 'mep-supply-voltage',
  templateUrl: './supply-voltage.component.html',
  styleUrls: ['./supply-voltage.component.scss', '../../../../../../common/styles/common.modus.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SupplyVoltageComponent implements OnInit {
  constructor(private readonly supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {
    this.options1pV$ = supplyFacade.fetchedNominalSinglePhaseVoltageOptions$;
    this.options3pV$ = supplyFacade.fetchedNominalThreePhaseVoltageOptions$;
    this.supply$ = supplyFacade.fetchedSupply$;

  }

  options1pV$: Observable<NumberOptions | undefined>;
  options3pV$: Observable<NumberOptions | undefined>;
  supply$: Observable<ViewSupply | null | undefined>;

  ngOnInit(): void {
    this.options1pV$ = this.supplyFacade.fetchedNominalSinglePhaseVoltageOptions$;
    this.options3pV$ = this.supplyFacade.fetchedNominalThreePhaseVoltageOptions$;
    this.supply$ = this.supplyFacade.fetchedSupply$;
  }

  
  onUpdate3pVoltage(threePhasevoltage: number, options: NumberOptions): void {
    console.log("Entered the \"onUpdate3pVoltage\" function");
    console.log("The new 3p Voltage is: " + threePhasevoltage);
    console.log("min3pVoltage: " + options.minValue + ", minInclusive3pVoltage: " + options.minValueInclusive
      + ", max3pVoltage: " + options.maxValue + ", maxInclusive3pVoltage: " + options.maxValueInclusive
      + ", optionsAvailable3pVoltage: " + options.available
      + ", optionsNotAvailableReason3pVoltage: " + options.notAvailableReason);

    if (this.isVoltageValid(threePhasevoltage, options)) {
      console.log("Called the \"set3PhaseVoltage\" action");
      this.store.dispatch(set3PhaseVoltage({ voltage: threePhasevoltage }));

    }

  }

  onUpdate1pVoltage(singlePhasevoltage: number, options: NumberOptions): void {
    console.log("Entered the \"onUpdate1pVoltage\" function");
    console.log("The new 1p Voltage is: " + singlePhasevoltage);
    console.log("min1pVoltage: " + options.minValue + ", minInclusive1pVoltage: " + options.minValueInclusive
      + ", max1pVoltage: " + options.maxValue + ", maxInclusive1pVoltage: " + options.maxValueInclusive
      + ", optionsAvailable1pVoltage: " + options.available
      + ", optionsNotAvailableReason1pVoltage: " + options.notAvailableReason);

    if (this.isVoltageValid(singlePhasevoltage, options)) {
      console.log("Called the \"set1PhaseVoltage\" action");
      this.store.dispatch(set1PhaseVoltage({ voltage: singlePhasevoltage }));
    }

  }

  isVoltageValid(voltage: number, options: NumberOptions): boolean {
    return isNumberValid(voltage, options);
  }

}