import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { CableFacade, SeparateCpcConductor, SeparateCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { NumberWithUnitsPipe } from 'libs/electricaldomain/common/pipes/numberWithUnits.pipe';
defineCustomElements();

@Component({
    selector: 'mep-cable-separate-cpc',
    imports: [CommonModule, FormsModule, TranslocoDirective, OverrideButtonsComponent, MatSelectModule, NumberWithUnitsPipe],
    templateUrl: './cable-separate-cpc.component.html',
    styleUrls: ['./cable-separate-cpc.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableSeparateCpcComponent {

  separateCpc$ : Observable<SeparateCpcConductor|undefined>;
  separateCpcOpts$ : Observable<SeparateCpcConductorOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    this.separateCpc$ = cableFacade.separateCpc$;
    this.separateCpcOpts$ = cableFacade.separateCpcOpts$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  onUpdateIsChecked(cpc: SeparateCpcConductor, checked: boolean){
    cpc.isUsed = checked;
    this.cableFacade.updateSeparateCpc(cpc);
  }

  onUpdateIsAuto(cpc: SeparateCpcConductor, isAuto: boolean){
    cpc.isAuto = !isAuto;
    this.cableFacade.updateSeparateCpc(cpc);
  }

  onUpdateSizeId(cpc: SeparateCpcConductor, event: MatSelectChange){
    cpc.sizeId = event.value;
    this.cableFacade.updateSeparateCpc(cpc);
  }

  getDisplayedSize(settings: SeparateCpcConductor | undefined, options: SeparateCpcConductorOptions | undefined): number {
    if( settings == null){
      return -1;
    }

    if (settings.isAuto && options?.cpcSizeCalculationResults != null) {
      const sizeOption = options.sizeId.availableOptions.find((opt) => {
         return opt.available == true && 
                parseFloat(opt.displayValue) == options.cpcSizeCalculationResults.actualSize;
      });

      if(sizeOption != null){
        return sizeOption.value;
      }
    }
    return settings.sizeId;
  }
}

