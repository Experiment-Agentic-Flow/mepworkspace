import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InGroundProperties, InGroundPropertiesOptions, CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { TranslocoDirective } from '@ngneat/transloco';

@Component({
  selector: 'mep-cable-soil-thermal-resistivity-ui',
  standalone: true,
  imports: [CommonModule, FormsModule,MatSelectModule, OverrideButtonsComponent, TranslocoDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './cable-soil-thermal-resistivity.ui.html',
  styleUrls: ['./cable-soil-thermal-resistivity.ui.scss'],
})
export class CableSoilThermalResistivityUi {
  inGroudProperties$: Observable<InGroundProperties | undefined>;
  inGroudPropertiesOptions$: Observable<InGroundPropertiesOptions | undefined>;
  calculatedCs$: Observable<number | undefined>;

  private isSoilThermalResValid: boolean;
  private isOverrideCsValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.inGroudProperties$ = cableFacade.inGroudProperties$;
    this.inGroudPropertiesOptions$ = cableFacade.fetchedInGroundPropertiesOptions$;
    this.calculatedCs$ = cableFacade.fetchedCalculatedCs$;
    this.isSoilThermalResValid = true;
    this.isOverrideCsValid = true;
  }


  checkIfSoilThermalResValid(str: number, opts: NumberOptions): boolean {
    this.isSoilThermalResValid = str !== null && isNumberValid(str, opts);
    return this.isSoilThermalResValid;
  }

  checkIfCsValid(cs: string, opts: NumberOptions, shouldOverrideCs: boolean): boolean {
    this.isOverrideCsValid = shouldOverrideCs ? isNumberValid(Number(cs), opts) : true;
    return this.isOverrideCsValid;
  }

  onUpdateSoilThermalRes(str: number): void {
    if (this.isSoilThermalResValid) {
      this.cableFacade.soilThermalResUpdated(str);
    }
  }

  onUpdateOverrideCs(overrideCsValue: string): void {
    if (this.isOverrideCsValid) {
      this.cableFacade.overrideCsUpdated(Number(overrideCsValue));
    }
  }

  checkApplyBtnStatus() : void {
    this.cableFacade.updateApplyEnable( this.isOverrideCsValid && this.isSoilThermalResValid );
  }

  onUpdateShouldOverrideCs(updatedValue: boolean) {
    this.cableFacade.updateShouldOverrideCs(updatedValue);
  }

  onUpdateStr(event: MatSelectChange) : void {
    this.cableFacade.soilThermalResUpdated(event.value);
  }
}
