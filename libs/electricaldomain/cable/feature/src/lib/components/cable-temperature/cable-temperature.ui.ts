import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms';
import { distinctUntilChanged, Observable } from 'rxjs';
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
export class CableTemperatureUi implements OnInit {
  static validationGroup = 'Temperature';

  readonly temperatureInputName: string = 'temperature';
  readonly caInputName: string = 'ca';

  cableThermalSettings$: Observable<CableThermalProperties | undefined>;
  cableThermalSettingsOptions$: Observable<CableThermalPropertiesOptions | undefined>;
  calculatedCa$: Observable<number | undefined>;

  overrideCa: number | null = null;

  private isTempValid: boolean;
  private isOverrideCaValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.cableThermalSettings$ = cableFacade.thermalSettings$;
    this.cableThermalSettingsOptions$ = cableFacade.fetchedCableThermalSettingsOptions$;
    this.calculatedCa$ = cableFacade.fetchedCalculatedCa$;
    this.isTempValid = true;
    this.isOverrideCaValid = true; 

    cableFacade.thermalSettings$.pipe(takeUntilDestroyed()).subscribe(ctp => this.overrideCa = ctp?.overrideCa ?? null);

    cableFacade.fetchedCableThermalSettingsOptions$.pipe(
      distinctUntilChanged((prev, curr) => prev?.defaultTemperature === curr?.defaultTemperature),
      takeUntilDestroyed()
    ).subscribe(cableThermalSettingsOp => {
      if (cableThermalSettingsOp && cableThermalSettingsOp.defaultTemperature !== undefined) {
        console.log('%cCableTemperatureUi: defaultTemperature updated to', 'background:pink; color:black; padding:2px 4px; border-radius:2px;',
          cableThermalSettingsOp.defaultTemperature);
        cableFacade.tempUpdated(cableThermalSettingsOp.defaultTemperature);
      }
    });
  }

  ngOnInit() {
      const temperatureWithOptions = this.cableFacade.temperatureWithOptionsSignal();

      if(temperatureWithOptions.options) {

        const isValid = this.checkIfTempValid(temperatureWithOptions.value, temperatureWithOptions.options);
 
        this.cableFacade.updateDetailsValidationErrors(
          isValid,
          CableTemperatureUi.validationGroup,
          this.temperatureInputName
        );
      }

      const overrideCaWithOptions = this.cableFacade.overrideCaWithOptionsSignal();

      if(overrideCaWithOptions.options && (overrideCaWithOptions.elected != null)) {

        const isValid = this.checkIfCaValid(
          overrideCaWithOptions.value, 
          overrideCaWithOptions.options, 
          overrideCaWithOptions.elected
        );
 
        this.cableFacade.updateDetailsValidationErrors(
          isValid,
          CableTemperatureUi.validationGroup,
          this.caInputName
        );
      }
  }

  validateTemperatureModel = validateNumberModel;

  checkIfTempValid(temp: number | null, tempOpts: NumberOptions): boolean {
    this.isTempValid = isNumberValid(temp, tempOpts);
    return this.isTempValid;
  }

  checkIfCaValid(ca: number | null, opts: NumberOptions, shouldOverrideCa: boolean): boolean {
    this.isOverrideCaValid = shouldOverrideCa ? isNumberValid(ca, opts) : true;
    return this.isOverrideCaValid;
  }

  onTempEditing(model: NgModel, opts: NumberOptions): void {
 
    const isValid = this.checkIfTempValid(model.value, opts);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableTemperatureUi.validationGroup,
      model.name
    );
  }

  onTempEditComplete(temperature: number | null, opts: NumberOptions): void {
 
    const isValid = this.checkIfTempValid(temperature, opts);
 
    if ((temperature !== null) && isValid) {
      this.cableFacade.tempUpdated(temperature);
    }
  }

  onOverrideCaEditing(model: NgModel, opts: NumberOptions, shouldOverrideCa: boolean): void {
 
    const isValid = this.checkIfCaValid(model.value, opts, shouldOverrideCa);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableTemperatureUi.validationGroup,
      model.name
    );
  }

  onOverrideCaEditComplete(overrideCa: number | null, opts: NumberOptions, shouldOverrideCa: boolean): void {
 
    const isValid = this.checkIfCaValid(overrideCa, opts, shouldOverrideCa);
 
    if ((overrideCa !== null) && isValid) {
      this.cableFacade.overrideCaUpdated(overrideCa);
    }
  }

  onUpdateShouldOverrideCa(shouldOverrideCa: boolean) {

    this.cableFacade.updateShouldOverrideCa(shouldOverrideCa);

    if (!shouldOverrideCa) {
      this.cableFacade.updateDetailsValidationErrors(true, CableTemperatureUi.validationGroup, this.caInputName);
    }
  }
}
