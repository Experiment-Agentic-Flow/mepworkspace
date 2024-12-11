import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { DistributionBoardFacade, Diversity, DiversityMode, DiversityOptions } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { decimalPlaceFormatter, isNumberValid, numberIntegerValidationError } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-db-voltagedropreserve',
  standalone: true,
  imports: [CommonModule, TranslocoDirective],
  templateUrl: './distributionboard-voltagedropreserve.component.html',
  styleUrls: ['./distributionboard-voltagedropreserve.component.scss'],
})
export class DistributionboardVoltagedropreserveComponent {
  diversity: Observable<Diversity | undefined>;
  diversityOptions: Observable<DiversityOptions | undefined>;
  voltageDropReserveInPercent: number | undefined;

  constructor(private distributionBoardFacade: DistributionBoardFacade, private translocoService: TranslocoService) {
    this.diversity = distributionBoardFacade.diversity$;
    this.diversityOptions = distributionBoardFacade.diversityOptions$;
  }

  checkIfVoltageDropReserveInPercentValid(voltageDropReserveInPercent: number, numberOptions: NumberOptions) : boolean{
    return isNumberValid(voltageDropReserveInPercent, numberOptions);
  }

  onUpdateVoltageDropReserveInPercent(event: Event, numberOptions: NumberOptions){

    this.voltageDropReserveInPercent = (event.target as HTMLInputElement).valueAsNumber;

    // We manually set the voltageDropReserveInPercent HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "getUiValue" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.getUiValue(this.voltageDropReserveInPercent, numberOptions.decimalPlaces);

    let isValid = this.checkIfVoltageDropReserveInPercentValid(this.voltageDropReserveInPercent, numberOptions);

    if(isValid){
      this.distributionBoardFacade.updateVoltageDropReserve(this.voltageDropReserveInPercent);
    }

    this.distributionBoardFacade.updateApplyEnable(isValid);
  }

  isVoltageDropReserveAvailable(diversityMode: DiversityMode, voltageDropReserveInPercentOptions: NumberOptions): boolean{
    return diversityMode == DiversityMode.DefineLoad && voltageDropReserveInPercentOptions.available;
  }

  getvoltageDropReserveInPercentError(propertyName: string, value: number, numberOptions: NumberOptions): string {
    return numberIntegerValidationError(propertyName, value, false, '', numberOptions, this.translocoService);
  }

  getvoltageDropReserveInVolts(voltageDropReserveInPercent: number, supplySecondaryV1Actual: number): number{
    let voltageDropReserveInVolts = null;

    if(supplySecondaryV1Actual === null){
      return voltageDropReserveInVolts!;
    }
    else{
      voltageDropReserveInVolts = supplySecondaryV1Actual * (voltageDropReserveInPercent * 0.01)
      voltageDropReserveInVolts = this.getUiValue(voltageDropReserveInVolts, 2);
    }
    return voltageDropReserveInVolts!;
  }

  getUiValue(value: number, decimalPlaces: number): number{
    return decimalPlaceFormatter(value, decimalPlaces);
  }
}
