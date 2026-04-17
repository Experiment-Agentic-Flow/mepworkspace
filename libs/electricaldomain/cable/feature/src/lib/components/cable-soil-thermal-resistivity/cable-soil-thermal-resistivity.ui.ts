import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel } from '@angular/forms';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { CableFacade, InGroundProperties, InGroundPropertiesOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';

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

  overrideCs: number | null = null;

  private isSoilThermalResistivityValid: boolean;
  private isOverrideCsValid: boolean;
  private isDropDown: boolean;
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly cableFacade: CableFacade = inject(CableFacade);

  constructor() {
    this.inGroudProperties$ = this.cableFacade.inGroudProperties$;
    this.inGroudPropertiesOptions$ = this.cableFacade.fetchedInGroundPropertiesOptions$;
    this.calculatedCs$ = this.cableFacade.fetchedCalculatedCs$;
    this.isSoilThermalResistivityValid = true;
    this.isOverrideCsValid = true;
    this.isInputEnabledSignal = this.cableFacade.inputEnabledSignal;

    this.cableFacade.inGroudProperties$.pipe(takeUntilDestroyed()).subscribe(igp => this.overrideCs = igp?.overrideCs ?? null);
    this.inGroudPropertiesOptions$.pipe(takeUntilDestroyed()).subscribe(opts => this.isDropDown = opts?.showSoilResistivityDropDown ?? false);
  }

  static validationGroup = 'SoilThermalResistivity';

  readonly soilThermalResistivityInputName: string = 'soilThermalResistivity';
  readonly csInputName: string = 'cs';

  ngOnInit() {
      const soilThermalResistivityWithOptions = this.cableFacade.soilThermalResistivityWithOptionsSignal();

      if(soilThermalResistivityWithOptions.options?.available || this.isDropDown) {
        const isValid = this.checkIfSoilThermalResistivityValid(
          soilThermalResistivityWithOptions.value, 
          soilThermalResistivityWithOptions.options,
          this.isDropDown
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

  checkIfSoilThermalResistivityValid(str: number | null, opts: NumberOptions, isDropDown: boolean = false): boolean {
    if (isDropDown) {
      this.isSoilThermalResistivityValid = (str !== null);
    } else {
      this.isSoilThermalResistivityValid = (str !== null) && isNumberValid(str, opts);
    }
    return this.isSoilThermalResistivityValid;
  }

  onSoilThermalResistivityEditing(model: NgModel, opts: NumberOptions): void {
 
    const isValid = this.checkIfSoilThermalResistivityValid(model.value, opts, this.isDropDown);
 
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
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_COMPONENT_CHANGE_CABLE, { 
      ComponentId: this.cableFacade.cableIdSignal(),
      IsSoilThermalResistivityManual: shouldOverrideCs });
  }

  onUpdateStr(event: MatSelectChange) : void {
    this.cableFacade.soilThermalResUpdated(event.value);
  }
}
