import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { CableFacade, CableThermalInsulation, CableThermalInsulationOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { FormsModule, NgModel } from '@angular/forms';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { TranslocoDirective } from '@jsverse/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'mep-cable-distance-ui',
    imports: [CommonModule, FormsModule, OverrideButtonsComponent, TranslocoDirective],
    templateUrl: './cable-distance.ui.html',
    styleUrls: ['./cable-distance.ui.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableDistanceUi implements OnInit {
  static validationGroup = 'Distance';

  readonly distanceInputName: string = 'distance';
  readonly ciInputName: string = 'ci';

  cableThermalInsulation$: Observable<CableThermalInsulation | undefined>;
  cableThermalInsulationOptions$: Observable<CableThermalInsulationOptions | undefined>;
  calculatedCi$: Observable<number | undefined>;
  isInputEnabledSignal: Signal<boolean>; 

  overrideCi: number | null = null;

  private isDistanceValid: boolean;
  private isOverrideCiValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.cableThermalInsulation$ = cableFacade.thermalInsulation$;
    this.cableThermalInsulationOptions$ = cableFacade.fetchedthermalInsulationOptions$;
    this.calculatedCi$ = cableFacade.fetchedCalculatedCi$;
    this.isDistanceValid = true;
    this.isOverrideCiValid = true;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;

    cableFacade.thermalInsulation$.pipe(takeUntilDestroyed()).subscribe(ctp => this.overrideCi = ctp?.overrideCi ?? null);
  }
  
  ngOnInit() {
      const distanceWithOptions = this.cableFacade.distanceWithOptionsSignal();

      if(distanceWithOptions.options){

        const isValid = this.checkIfDistanceValid(distanceWithOptions.value, distanceWithOptions.options);
 
        this.cableFacade.updateDetailsValidationErrors(
          isValid,
          CableDistanceUi.validationGroup,
          this.distanceInputName
        );
      }

      const overrideCiWithOptions = this.cableFacade.overrideCiWithOptionsSignal();

      if(overrideCiWithOptions.options){

        const isValid = this.checkIfCiValid(overrideCiWithOptions.value, overrideCiWithOptions.options);
 
        this.cableFacade.updateDetailsValidationErrors(
          isValid,
          CableDistanceUi.validationGroup,
          this.ciInputName
        );
      }
  }

  checkIfDistanceValid(distance: number | null, distanceOpts: NumberOptions): boolean {

    this.isDistanceValid = isNumberValid(distance, distanceOpts);
    return this.isDistanceValid;
  }

  checkIfCiValid(overrideCi: number | null, overrideCiOpts: NumberOptions): boolean {

    this.isOverrideCiValid = isNumberValid(overrideCi, overrideCiOpts);
    return this.isOverrideCiValid;
  }

  onDistanceEditing(model: NgModel, opts: NumberOptions): void {
 
    const isValid = this.checkIfDistanceValid(model.value, opts);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableDistanceUi.validationGroup,
      model.name
    );
  }

  onDistanceEditComplete(distance: number | null, opts: NumberOptions): void {
 
    const isValid = this.checkIfDistanceValid(distance, opts);
 
    if ((distance !== null) && isValid) {
      this.cableFacade.distanceUpdated(distance);
    }
  }

  onOverrideCiEditing(model: NgModel, opts: NumberOptions): void {
 
    const isValid = this.checkIfCiValid(model.value, opts);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableDistanceUi.validationGroup,
      model.name
    );
  }

  onOverrideCiEditComplete(overrideCi: number | null, opts: NumberOptions): void {
 
    const isValid = this.checkIfCiValid(overrideCi, opts);
 
    if ((overrideCi !== null) && isValid) {
      this.cableFacade.overrideCiUpdated(overrideCi);
    }
  }

  onUpdateShouldOverrideCi(shouldOverrideCi: boolean) {

    this.cableFacade.updateShouldOverrideCi(shouldOverrideCi);

    if (!shouldOverrideCi) {
      this.cableFacade.updateDetailsValidationErrors(true, CableDistanceUi.validationGroup, this.ciInputName);
    }
  }
}
