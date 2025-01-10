import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { TranslocoDirective } from '@ngneat/transloco';

import { CableFacade, CableThermalProperties, CableThermalPropertiesOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import {OverrideButtonsComponent} from "@hcworkspace/electricaldomain/common/components/override-buttons";
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

defineCustomElements();

@Component({
  selector: 'mep-cable-temperature-ui',
  standalone: true,
  imports: [CommonModule, FormsModule, OverrideButtonsComponent, TranslocoDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './cable-temperature.ui.html',
  styleUrls: ['./cable-temperature.ui.scss'],
})
export class CableTemperatureUi {

  cableThermalSettings$: Observable<CableThermalProperties | undefined>;
  cableThermalSettingsOptions$: Observable<CableThermalPropertiesOptions | undefined>;
  calculatedCa$: Observable<number | undefined>;

  private isTempValid: boolean;
  private isOverrideCaValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.cableThermalSettings$ = cableFacade.thermalSettings$;
    this.cableThermalSettingsOptions$ = cableFacade.fetchedCableThermalSettingsOptions$;
    this.calculatedCa$ = cableFacade.fetchedCalculatedCa$;
    this.isTempValid = true;
    this.isOverrideCaValid = true;
  }

  validateTemperatureModel = validateNumberModel;

  checkIfTempValid(temp: number, tempOpts: NumberOptions): boolean {
    this.isTempValid = isNumberValid(temp, tempOpts);
    return this.isTempValid;
  }

  checkIfCaValid(ca: string, caOpts: NumberOptions): boolean {
    this.isOverrideCaValid = isNumberValid(Number(ca), caOpts);
    return this.isOverrideCaValid;
  }

  onTempEditing(temp: number | null, tempOpts: NumberOptions) : void {

    const isTempValid = (temp !== null) && this.checkIfTempValid(temp, tempOpts);

    this.cableFacade.updateApplyEnable(isTempValid && this.isOverrideCaValid);
  }

  onTempEditComplete(temp: number | null, tempOpts: NumberOptions): void {

    const isTempValid = (temp !== null) && this.checkIfTempValid(temp, tempOpts);

    if (isTempValid) {
      this.cableFacade.tempUpdated(temp);
    }
  
    this.cableFacade.updateApplyEnable(isTempValid && this.isOverrideCaValid);
  }

  onUpdateOverrideCa(overrideCaValue: string): void {
    if (this.isOverrideCaValid) {
      this.cableFacade.overrideCaUpdated(Number(overrideCaValue));
    }
  }

  onUpdateShouldOverrideCa(updatedValue: boolean) {
    this.cableFacade.updateShouldOverrideCa(updatedValue);
  }

  checkApplyBtnStatus() : void {
    this.cableFacade.updateApplyEnable( this.isOverrideCaValid && this.isTempValid );
  }
}
