import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import {
  set1PhaseVoltage,
  set3PhaseVoltage,
  SupplyEntity,
  SupplyFacade,
  ViewSupply,
} from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { isNumberValid } from '../../../../../../common/data-access/src/lib/common.functions';
import { NumberOptions } from '../../../../../../common/data-access/src/lib/common.models';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

@Component({
  selector: 'mep-supply-voltage',
  templateUrl: './supply-voltage.component.html',
  styleUrls: ['./supply-voltage.component.scss'],
  imports: [CommonModule, FormsModule, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SupplyVoltageComponent implements OnInit {
  static validationGroup = 'Voltage';

  readonly ThreePhaseVoltageInputName: string = '3phaseVoltage';
  readonly SinglePhaseVoltageInputName: string = '1phaseVoltage';

  options1pV$: Observable<NumberOptions | undefined>;
  options3pV$: Observable<NumberOptions | undefined>;
  supply$: Observable<ViewSupply | null | undefined>;

  isInputEnabledSignal: Signal<boolean>;

  constructor(
    private readonly supplyFacade: SupplyFacade,
    private readonly store: Store<SupplyEntity>,
    private applyService: ApplyStateService
  ) {
    this.options1pV$ = supplyFacade.fetchedNominalSinglePhaseVoltageOptions$;
    this.options3pV$ = supplyFacade.fetchedNominalThreePhaseVoltageOptions$;
    this.supply$ = supplyFacade.fetchedSupply$;
    this.isInputEnabledSignal = supplyFacade.inputEnabledSignal;
  }

  ngOnInit(): void {
    this.options1pV$ = this.supplyFacade.fetchedNominalSinglePhaseVoltageOptions$;
    this.options3pV$ = this.supplyFacade.fetchedNominalThreePhaseVoltageOptions$;
    this.supply$ = this.supplyFacade.fetchedSupply$;
  }

  onVoltageEditing(model: NgModel, options: NumberOptions) {
    const isValid = this.isVoltageValid(model.value, options);

    this.supplyFacade.updateConnectionAndVoltageValidationErrors(
      isValid,
      SupplyVoltageComponent.validationGroup,
      model.name
    );
  }

  on3pVoltageEditComplete(threePhasevoltage: number | null, options: NumberOptions): void {
    // console.log("Entered the \"onUpdate3pVoltage\" function");
    // console.log("The new 3p Voltage is: " + threePhasevoltage);
    // console.log("min3pVoltage: " + options.minValue + ", minInclusive3pVoltage: " + options.minValueInclusive
    //   + ", max3pVoltage: " + options.maxValue + ", maxInclusive3pVoltage: " + options.maxValueInclusive
    //   + ", optionsAvailable3pVoltage: " + options.available
    //   + ", optionsNotAvailableReason3pVoltage: " + options.notAvailableReason);

    const isValid = this.isVoltageValid(threePhasevoltage, options);

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    if (isValid) {
      console.log('Called the "set3PhaseVoltage" action');

      this.supplyFacade.update3PhaseVoltage(threePhasevoltage!);
    }
  }

  on1pVoltageEditComplete(singlePhasevoltage: number | null, options: NumberOptions): void {
    // console.log("Entered the \"onUpdate1pVoltage\" function");
    // console.log("The new 1p Voltage is: " + singlePhasevoltage);
    // console.log("min1pVoltage: " + options.minValue + ", minInclusive1pVoltage: " + options.minValueInclusive
    //   + ", max1pVoltage: " + options.maxValue + ", maxInclusive1pVoltage: " + options.maxValueInclusive
    //   + ", optionsAvailable1pVoltage: " + options.available
    //   + ", optionsNotAvailableReason1pVoltage: " + options.notAvailableReason);

    const isValid = this.isVoltageValid(singlePhasevoltage, options);

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    if (isValid) {
      console.log('Called the "set1PhaseVoltage" action');

      this.supplyFacade.update1PhaseVoltage(singlePhasevoltage!);
    }
  }

  isVoltageValid(voltage: number | null, options: NumberOptions): boolean {
    return isNumberValid(voltage, options);
  }
}
