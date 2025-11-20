import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { AllowanceType, CableFacade, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { FormsModule, NgModel } from '@angular/forms';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { MatChipsModule } from '@angular/material/chips';
import { TranslocoDirective } from '@jsverse/transloco';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { UiconfigDirective } from 'electricaldomain-common-directives';

defineCustomElements();

@Component({
    selector: 'mep-cable-length-ui',
    imports: [CommonModule, FormsModule, OverrideButtonsComponent, MatChipsModule, TranslocoDirective, UiconfigDirective],
    templateUrl: './cable-length.ui.html',
    styleUrls: ['./cable-length.ui.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableLengthUi implements OnInit {
  static validationGroup = 'CableLength';

  readonly cableLengthInputName: string = 'designLength';
  readonly overrideDesignAllowanceInputName: string = 'designAllowance';
  
  length$: Observable<CableLength | undefined>;
  lengthOptions$: Observable<CableLengthOptions | undefined>;
  isDesignLengthValid: boolean = true;
  isDesignAllowanceValid: boolean = true;
  isInputEnabledSignal: Signal<boolean>; 
  isCableLengthReadOnly : boolean = false;

  private calcDesignAllowance: number;
  //private totalLength: number;

  constructor(private cableFacade: CableFacade, private uiconfigReaderService: UiConfigReaderService) {
    this.length$ = cableFacade.length$;
    this.lengthOptions$ = cableFacade.fetchedLengthOptions$;
    this.calcDesignAllowance = 0;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
    // this.totalLength = 0;
  }
  
  ngOnInit() {
      
      let cableLengthUiConfig = this.uiconfigReaderService.getUiConfig('cable.navigation.details.designLength');
      if(cableLengthUiConfig?.enabled === false){
        this.isCableLengthReadOnly = true;
      }

      const cableLengthWithOptions = this.cableFacade.cableLengthWithOptionsSignal();
      if(cableLengthWithOptions.options){

        const isValid = this.checkIfDesignLengthValid(cableLengthWithOptions.value, cableLengthWithOptions.options);
 
        this.cableFacade.updateDetailsValidationErrors(
          isValid,
          CableLengthUi.validationGroup,
          this.cableLengthInputName
        );
      }

      if(!this.uiconfigReaderService.getUiConfig('cable.navigation.details.designAllowance').visible){
        return;
      }

      const overrideDesignAllowanceWithOptions = this.cableFacade.overrideDesignAllowanceWithOptionsSignal();

      if(overrideDesignAllowanceWithOptions.options){

        const isValid = this.checkIfDesignAllowanceValid(
          overrideDesignAllowanceWithOptions.value,
          overrideDesignAllowanceWithOptions.options
        );
 
        this.cableFacade.updateDetailsValidationErrors(
          isValid,
          CableLengthUi.validationGroup,
          this.overrideDesignAllowanceInputName
        );
      }
  }

  onCableLengthEditing(model: NgModel, opts: NumberOptions): void {
 
    const isValid = this.checkIfDesignLengthValid(model.value, opts);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid && this.isDesignAllowanceValid,
      CableLengthUi.validationGroup,
      model.name
    );
  }

  onCableLengthEditComplete(cableLength: CableLength, opts: NumberOptions): void {
 
    const isValid = this.checkIfDesignLengthValid(cableLength.length, opts);
 
    if ((cableLength.length !== null) && isValid) {
      this.cableFacade.updateCableLength(cableLength.length);
      this.calculateLengths(cableLength);
    }
  }

  onOverrideDesignAllowanceEditing(model: NgModel, opts: NumberOptions): void {
 
    const isValid = this.checkIfDesignAllowanceValid(model.value, opts);
 
    this.cableFacade.updateDetailsValidationErrors(
      isValid,
      CableLengthUi.validationGroup,
      model.name
    );
  }

  onOverrideDesignAllowanceEditComplete(cableLength: CableLength, opts: NumberOptions): void {
 
    const isValid = this.checkIfDesignAllowanceValid(cableLength.overrideDesignAllowance, opts);
 
    if ((cableLength.overrideDesignAllowance !== null) && isValid) {
      this.cableFacade.updateOverrideDesignAllowance(cableLength.overrideDesignAllowance);
      this.calculateLengths(cableLength);
    }
  }

  updateOverrideDesignAllowance(overrideVal: boolean, cableLength: CableLength): void {
    cableLength.shouldOverrideDesignAllowance = overrideVal;
    if (!overrideVal) {
      cableLength.overrideDesignAllowance = 0;
      this.cableFacade.updateDetailsValidationErrors(true, CableLengthUi.validationGroup, this.overrideDesignAllowanceInputName);
    }
    this.cableFacade.updateShouldOverrideDesignAllowance(overrideVal);

    this.calculateLengths(cableLength);
  }

  updateOverrideDesignAllowanceType(allowanceType: AllowanceType, cableLength: CableLength): void {
    cableLength.overrideDesignAllowanceType = allowanceType;
    this.cableFacade.updateOverrideDesignAllowanceType(allowanceType);
    this.calculateLengths(cableLength);
  }

  checkIfDesignLengthValid(length: number | null, opts: NumberOptions): boolean {
    this.isDesignLengthValid = (length !== null) && isNumberValid(length, opts);
    return this.isDesignLengthValid;
  }

  checkIfDesignAllowanceValid(allowance: number | null, opts: NumberOptions): boolean {

    this.isDesignAllowanceValid = (allowance !== null) && isNumberValid(allowance, opts);
    return this.isDesignAllowanceValid;
  }

  calculateLengths(cblLen: CableLength): void {
    this.calculateDesignAllowance(cblLen);
    this.totalLength(cblLen.length);
  }

  calculateDesignAllowance(cblLen: CableLength): number {
    if (cblLen.shouldOverrideDesignAllowance) {
      this.calcDesignAllowance = cblLen.overrideDesignAllowanceType == AllowanceType.Percentage ? (cblLen.length * cblLen.overrideDesignAllowance) / 100 : cblLen.overrideDesignAllowance;
    } else {
      this.calcDesignAllowance = 0;
    }
    return this.calcDesignAllowance;
  }

  totalLength(length: number): number {
    // this.totalLength = this.calcDesignAllowance + cblLen.length;
    return this.calcDesignAllowance + length;
  }

  unitsDetermination(allowanceType: AllowanceType): string {
    return allowanceType == AllowanceType.Percentage ? "%" : "m";
  }

}
