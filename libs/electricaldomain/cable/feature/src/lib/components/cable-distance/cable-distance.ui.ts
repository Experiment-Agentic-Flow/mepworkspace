import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { CableFacade, CableThermalInsulation, CableThermalInsulationOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { FormsModule } from '@angular/forms';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { TranslocoDirective } from '@ngneat/transloco';

@Component({
  selector: 'mep-cable-distance-ui',
  standalone: true,
  imports: [CommonModule, FormsModule, OverrideButtonsComponent, TranslocoDirective],
  templateUrl: './cable-distance.ui.html',
  styleUrls: ['./cable-distance.ui.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableDistanceUi {
  cableThermalInsulation$: Observable<CableThermalInsulation | undefined>;
  cableThermalInsulationOptions$: Observable<CableThermalInsulationOptions | undefined>;
  calculatedCi$: Observable<number | undefined>;

  private isDistanceValid: boolean;
  private isOverrideCiValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.cableThermalInsulation$ = cableFacade.thermalInsulation$;
    this.cableThermalInsulationOptions$ = cableFacade.fetchedthermalInsulationOptions$;
    this.calculatedCi$ = cableFacade.fetchedCalculatedCi$;
    this.isDistanceValid = true;
    this.isOverrideCiValid = true;
  }


  checkIfDistanceValid(distance: number, distanceOpts: NumberOptions): boolean {
    this.isDistanceValid = isNumberValid(distance, distanceOpts);
    return this.isDistanceValid;
  }

  checkIfCiValid(ci: string, ciOpts: NumberOptions): boolean {
    this.isOverrideCiValid = isNumberValid(Number(ci), ciOpts);
    return this.isOverrideCiValid;
  }

  onUpdateDistance(distance: number): void {
    if (this.isDistanceValid) {
      this.cableFacade.distanceUpdated(distance);
    }
  }

  onUpdateOverrideCi(overrideCiValue: string): void {
    if (this.isOverrideCiValid) {
      this.cableFacade.overrideCiUpdated(Number(overrideCiValue));
    }
  }

  checkApplyBtnStatus() : void { this.cableFacade.updateApplyEnable( this.isOverrideCiValid && this.isDistanceValid ); }

  onUpdateShouldOverrideCi(updatedValue: boolean) { this.cableFacade.updateShouldOverrideCi(updatedValue);
  }
}
