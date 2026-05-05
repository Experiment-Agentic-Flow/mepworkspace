import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { Observable, filter, pairwise } from 'rxjs';

import { CableFacade, CableThermalProperties, CableThermalPropertiesOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { OverrideButtonsComponent } from "@hcworkspace/electricaldomain/common/components/override-buttons";
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { isNumberValid, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

defineCustomElements();

@Component({
    selector: 'mep-cable-temperature-ui',
    imports: [CommonModule, FormsModule, OverrideButtonsComponent, TranslocoDirective],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    templateUrl: './cable-temperature.ui.html',
    styleUrls: ['./cable-temperature.ui.scss']
})
export class CableTemperatureUi implements OnInit {
  static validationGroup = 'Temperature';

  readonly temperatureInputName: string = 'temperature';
  readonly caInputName: string = 'ca';

  cableThermalSettings$: Observable<CableThermalProperties | undefined>;
  cableThermalSettingsOptions$: Observable<CableThermalPropertiesOptions | undefined>;
  calculatedCa$: Observable<number | undefined>;

  overrideCa: number | null = null;

  isInputEnabledSignal: Signal<boolean>; 

  private isTempValid: boolean;
  private isOverrideCaValid: boolean;
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly cableFacade: CableFacade = inject(CableFacade);
  private readonly applyService: ApplyStateService = inject(ApplyStateService);

  constructor() {
    this.cableThermalSettings$ = this.cableFacade.thermalSettings$;
    this.cableThermalSettingsOptions$ = this.cableFacade.fetchedCableThermalSettingsOptions$;
    this.calculatedCa$ = this.cableFacade.fetchedCalculatedCa$;
    this.isTempValid = true;
    this.isOverrideCaValid = true; 
    this.isInputEnabledSignal = this.cableFacade.inputEnabledSignal;
    this.cableFacade.thermalSettings$.pipe(takeUntilDestroyed()).subscribe(ctp => this.overrideCa = ctp?.overrideCa ?? null);

    this.cableFacade.fetchedDefaultTemperature$.pipe(
      pairwise(),
      filter(([prev, curr]) => prev !== curr && prev !== undefined && prev !== null && curr !== undefined && curr !== null),
      takeUntilDestroyed()
    ).subscribe(([_, defaultTemperature]) => {
        this.cableFacade.tempUpdated(Number(defaultTemperature));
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
    
    if(this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }
 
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
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_COMPONENT_CHANGE_CABLE, { 
      ComponentId: this.cableFacade.cableIdSignal(),
      IsAmbientTemperatureManual: shouldOverrideCa });
  }

  isTemperatureAvailable(temperatureOpts: NumberOptions | undefined, isInputEnabled: boolean): boolean {
    return temperatureOpts?.available && isInputEnabled;
  }
}
