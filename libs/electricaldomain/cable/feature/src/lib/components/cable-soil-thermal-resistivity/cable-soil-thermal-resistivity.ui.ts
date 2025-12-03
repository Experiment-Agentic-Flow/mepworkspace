import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, Signal } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { CableFacade, InGroundProperties, InGroundPropertiesOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { TranslocoDirective } from '@jsverse/transloco';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { map, Observable } from 'rxjs';

@Component({
    selector: 'mep-cable-soil-thermal-resistivity-ui',
    imports: [CommonModule, FormsModule, MatSelectModule, OverrideButtonsComponent, TranslocoDirective],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    templateUrl: './cable-soil-thermal-resistivity.ui.html',
    styleUrls: ['./cable-soil-thermal-resistivity.ui.scss']
})
export class CableSoilThermalResistivityUi implements OnInit {
  inGroudProperties$: Observable<InGroundProperties | undefined>;
  inGroudPropertiesOptions$: Observable<InGroundPropertiesOptions | undefined>;
  calculatedCs$: Observable<number | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  private isSoilThermalResistivityValid: boolean;
  private isOverrideCsValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.inGroudProperties$ = cableFacade.inGroudProperties$.pipe(
      map(inGroudProperties => {
        // Return a copy to avoid mutating the state directly
        return { ...inGroudProperties };
      })
    );
    this.inGroudPropertiesOptions$ = cableFacade.fetchedInGroundPropertiesOptions$;
    this.calculatedCs$ = cableFacade.fetchedCalculatedCs$;
    this.isSoilThermalResistivityValid = true;
    this.isOverrideCsValid = true;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  static validationGroup = 'SoilThermalResistivity';

  readonly soilThermalResistivityInputName: string = 'soilThermalResistivity';
  readonly csInputName: string = 'cs';

  ngOnInit() {
      const soilThermalResistivityWithOptions = this.cableFacade.soilThermalResistivityWithOptionsSignal();

      if(soilThermalResistivityWithOptions.options) {

        const isValid = this.checkIfSoilThermalResistivityValid(
          soilThermalResistivityWithOptions.value, 
          soilThermalResistivityWithOptions.options
        );
 
        this.cableFacade.updateDetailsValidationErrors(
          isValid,
          CableSoilThermalResistivityUi.validationGroup,
          this.soilThermalResistivityInputName
        );
      }

      const overrideCsWithOptions = this.cableFacade.overrideCsWithOptionsSignal();

      if(overrideCsWithOptions.options && (overrideCsWithOptions.elected != null)) {

        const isValid = this.checkIfCsValid(
          overrideCsWithOptions.value, 
          overrideCsWithOptions.options, 
          overrideCsWithOptions.elected
        );
 
        this.cableFacade.updateDetailsValidationErrors(
          isValid,
          CableSoilThermalResistivityUi.validationGroup,
          this.csInputName
        );
      }
  }

  checkIfSoilThermalResistivityValid(str: number | null, opts: NumberOptions): boolean {
    this.isSoilThermalResistivityValid = (str !== null) && isNumberValid(str, opts);
    return this.isSoilThermalResistivityValid;
  }

  onSoilThermalResistivityEditing(model: NgModel, opts: NumberOptions): void {
 
    const isValid = this.checkIfSoilThermalResistivityValid(model.value, opts);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableSoilThermalResistivityUi.validationGroup,
      model.name
    );
  }

  onSoilThermalResistivityEditComplete(str: number | null, opts: NumberOptions): void {
 
    const isValid = this.checkIfSoilThermalResistivityValid(str, opts);
 
    if ((str !== null) && isValid) {
      this.cableFacade.soilThermalResUpdated(str);
    }
  }

  checkIfCsValid(cs: number | null, opts: NumberOptions, shouldOverrideCs: boolean): boolean {
    this.isOverrideCsValid = shouldOverrideCs ? isNumberValid(cs, opts) : true;
    return this.isOverrideCsValid;
  }

  onOverrideCsEditing(model: NgModel, opts: NumberOptions, shouldOverrideCs: boolean): void {
 
    const isValid = this.checkIfCsValid(model.value, opts, shouldOverrideCs);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableSoilThermalResistivityUi.validationGroup,
      model.name
    );
  }

  onOverrideCsEditComplete(overrideCs: number | null, opts: NumberOptions, shouldOverrideCs: boolean): void {
 
    const isValid = this.checkIfCsValid(overrideCs, opts, shouldOverrideCs);
 
    if ((overrideCs !== null) && isValid) {
      this.cableFacade.overrideCsUpdated(overrideCs);
    }
  }

  onUpdateShouldOverrideCs(shouldOverrideCs: boolean) {
    this.cableFacade.updateShouldOverrideCs(shouldOverrideCs);

    if (!shouldOverrideCs) {
      this.cableFacade.updateDetailsValidationErrors(
        true, 
        CableSoilThermalResistivityUi.validationGroup, 
        this.csInputName);
    }
  }

  onUpdateStr(event: MatSelectChange) : void {
    this.cableFacade.soilThermalResUpdated(event.value);
  }
}
