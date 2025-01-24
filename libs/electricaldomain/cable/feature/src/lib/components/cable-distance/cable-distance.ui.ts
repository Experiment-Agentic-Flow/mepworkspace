import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { CableFacade, CableThermalInsulation, CableThermalInsulationOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { FormsModule, NgModel } from '@angular/forms';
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
export class CableDistanceUi implements OnInit {
  static validationGroup = 'Distance';

  readonly distanceInputName: string = 'distance';
  readonly overrideCiInputName: string = 'overrideCi';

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
      // else{
      //   console.log("%cdistanceWithOptions:", "background:rgb(235, 248, 248); color: green;");
      //   console.log(distanceWithOptions);
      // }

      const overrideCiWithOptions = this.cableFacade.overrideCiWithOptionsSignal();

      if(overrideCiWithOptions.options){

        const isValid = this.checkIfCiValid(overrideCiWithOptions.value, overrideCiWithOptions.options);
 
        this.cableFacade.updateDetailsValidationErrors(
          isValid,
          CableDistanceUi.validationGroup,
          this.overrideCiInputName
        );
      }
      // else{
      //   console.log("%coverrideCiWithOptions:", "background:rgb(235, 248, 248); color: green;");
      //   console.log(overrideCiWithOptions);
      // }
  }

  checkIfDistanceValid(distance: number | null, distanceOpts: NumberOptions): boolean {

    this.isDistanceValid = isNumberValid(distance, distanceOpts);
    return this.isDistanceValid;
  }

  checkIfCiValid(overrideCi: number | null, overrideCiOpts: NumberOptions): boolean {

    this.isOverrideCiValid = isNumberValid(overrideCi, overrideCiOpts);
    return this.isOverrideCiValid;
  }

  checkApplyBtnStatus() : void {
     this.cableFacade.updateApplyEnable( this.isOverrideCiValid && this.isDistanceValid ); 
  }
  onDistanceEditing(model: NgModel, opts: NumberOptions): void {
 
    const isValid = this.checkIfDistanceValid(model.value, opts);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableDistanceUi.validationGroup,
      model.name
    );
  }

  // onUpdateDistance(distance: number): void {
  //   if (this.isDistanceValid) {
  //     this.cableFacade.distanceUpdated(distance);
  //   }
  // }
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

  // onUpdateOverrideCi(overrideCiValue: string): void {
  //   if (this.isOverrideCiValid) {
  //     this.cableFacade.overrideCiUpdated(Number(overrideCiValue));
  //   }
  // }
  onOverrideCiEditComplete(overrideCi: number | null, opts: NumberOptions): void {
 
    const isValid = this.checkIfCiValid(overrideCi, opts);
 
    if ((overrideCi !== null) && isValid) {
      this.cableFacade.overrideCiUpdated(overrideCi);
    }
  }

  onUpdateShouldOverrideCi(updatedValue: boolean) { this.cableFacade.updateShouldOverrideCi(updatedValue);
  }
}
