import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { AllowanceType, CableFacade, CableLength, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { FormsModule } from '@angular/forms';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { MatChipsModule } from '@angular/material/chips';
import { TranslocoDirective } from '@ngneat/transloco';

defineCustomElements();

@Component({
  selector: 'mep-cable-length-ui',
  standalone: true,
  imports: [CommonModule, FormsModule, OverrideButtonsComponent, MatChipsModule, TranslocoDirective],
  templateUrl: './cable-length.ui.html',
  styleUrls: ['./cable-length.ui.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
  })
export class CableLengthUi {

  length$: Observable<CableLength | undefined>;
  lengthOptions$: Observable<CableLengthOptions | undefined>;
  isDesignLengthValid: boolean = true;
  isDesignAllowanceValid: boolean = true;

  private calcDesignAllowance: number;
  //private totalLength: number;

  constructor(private cableFacade: CableFacade) {
    this.length$ = cableFacade.length$;
    this.lengthOptions$ = cableFacade.fetchedLengthOptions$;
    this.calcDesignAllowance = 0;
    // this.totalLength = 0;
  }

  updateCableLength(cableLength: CableLength) {
    this.cableFacade.updateCableLength(cableLength);
    this.calculateLengths(cableLength);
  }

  updateOverrideDesignAllowance(overrideVal: boolean, cableLength: CableLength): void {
    cableLength.shouldOverrideDesignAllowance = overrideVal;
    if (!overrideVal) {
      cableLength.overrideDesignAllowance = 0;
    }
    this.updateCableLength(cableLength);
  }

  updateOverrideDesignAllowanceType(allowanceType: AllowanceType, cableLength: CableLength): void {
    cableLength.overrideDesignAllowanceType = allowanceType;
    this.updateCableLength(cableLength);

  }

  checkApplyBtnStatus(): void {
    this.cableFacade.updateApplyEnable(this.isDesignLengthValid && this.isDesignAllowanceValid);
  }

  checkIfDesignLengthValid(length: number, opts: NumberOptions): boolean {
    this.isDesignLengthValid = length !== null && isNumberValid(length, opts);
    return this.isDesignLengthValid;
  }

  checkIfDesignAllowanceValid(allowance: number, opts: NumberOptions): boolean {

    this.isDesignAllowanceValid = allowance !== null && isNumberValid(allowance, opts);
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
