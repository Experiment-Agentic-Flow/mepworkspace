import { Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms';
import { Observable } from 'rxjs';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import {
  DistributionBoardFacade,
  Diversity,
  DiversityMode,
  DiversityOptions,
} from '@hcworkspace/electricaldomain/distributionboard/data-access';

import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import {
  decimalPlaceFormatter,
  isNumberValid,
  numberValidationError,
} from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-db-voltagedropreserve',
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './distributionboard-voltagedropreserve.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./distributionboard-voltagedropreserve.component.scss'],
})
export class DistributionboardVoltagedropreserveComponent {
  static validationGroup: string = CommonConstants.VoltageDropReserve;

  readonly voltageDropReserveInPercentInputName: string = CommonConstants.voltageDropReserveInPercent;

  isInputEnabledSignal: Signal<boolean>;

  diversity: Diversity | null = null;
  voltageDropReserveInPercent: number | null = null;

  diversityOptions$: Observable<DiversityOptions | undefined>;

  constructor(
    private distributionBoardFacade: DistributionBoardFacade,
    private translocoService: TranslocoService
  ) {
    this.isInputEnabledSignal = distributionBoardFacade.isInputEnabledSignal;

    distributionBoardFacade.diversity$.pipe(takeUntilDestroyed()).subscribe((diversity) => {
      const newVoltageDropReserveInPercent = diversity?.voltageDropReserveInPercent;

      if (newVoltageDropReserveInPercent !== this.diversity?.voltageDropReserveInPercent) {
        this.voltageDropReserveInPercent = newVoltageDropReserveInPercent ?? null;
      }

      this.diversity = diversity ?? null;
    });

    this.diversityOptions$ = distributionBoardFacade.diversityOptions$;

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      this.checkIfVoltageDropReserveInPercentValid(
        this.voltageDropReserveInPercent,
        this.distributionBoardFacade.diversityOptionsSignal()?.voltageDropReserveInPercent!
      ),
      DistributionboardVoltagedropreserveComponent.validationGroup,
      this.voltageDropReserveInPercentInputName
    );
  }

  checkIfVoltageDropReserveInPercentValid(
    voltageDropReserveInPercent: number | null,
    numberOptions: NumberOptions
  ): boolean {
    return isNumberValid(voltageDropReserveInPercent, numberOptions);
  }

  onVoltageDropReserveInPercentEditing(voltageDropReserveInPercent: number | null, options: NumberOptions): void {
    let isValid = this.checkIfVoltageDropReserveInPercentValid(voltageDropReserveInPercent, options);

    this.distributionBoardFacade.updateBoardLoadingMethodValidationErrors(
      isValid,
      DistributionboardVoltagedropreserveComponent.validationGroup,
      this.voltageDropReserveInPercentInputName
    );
  }

  onVoltageDropReserveInPercentEditComplete(voltageDropReserveInPercent: number | null, options: NumberOptions) {
    let isValid = this.checkIfVoltageDropReserveInPercentValid(voltageDropReserveInPercent, options);

    if (!isValid) {
      return;
    }

    this.distributionBoardFacade.updateVoltageDropReserve(voltageDropReserveInPercent!);
  }

  isVoltageDropReserveAvailable(
    diversityMode: DiversityMode,
    voltageDropReserveInPercentOptions: NumberOptions
  ): boolean {
    return diversityMode == DiversityMode.DefineLoad && voltageDropReserveInPercentOptions.available;
  }

  getvoltageDropReserveInPercentError(propertyName: string, value: number, numberOptions: NumberOptions): string {
    return numberValidationError(propertyName, value, false, '', numberOptions, this.translocoService);
  }

  getvoltageDropReserveInVolts(
    voltageDropReserveInPercent: number | null,
    supplySecondaryV1Actual: number | null,
    decimalPlaces: number | null,
    options: NumberOptions
  ): number | null {
    if (voltageDropReserveInPercent === null || supplySecondaryV1Actual === null || decimalPlaces === null) {
      return null;
    }

    let isValid = this.checkIfVoltageDropReserveInPercentValid(voltageDropReserveInPercent, options);

    if (!isValid) {
      return null;
    }

    let voltageDropReserveInVolts = supplySecondaryV1Actual * voltageDropReserveInPercent * 0.01;

    voltageDropReserveInVolts = decimalPlaceFormatter(voltageDropReserveInVolts, decimalPlaces);

    return voltageDropReserveInVolts;
  }
}
