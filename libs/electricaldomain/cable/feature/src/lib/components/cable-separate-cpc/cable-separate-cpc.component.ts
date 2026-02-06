import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { CableFacade, SeparateCpcConductor, SeparateCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { EVENT_SEPARATE_CIRCUIT_PROTECTIVE_CONDUCTOR_MODE_TOGGLED, EVENT_SEPARATE_CIRCUIT_PROTECTIVE_CONDUCTOR_TOGGLED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { NumberWithUnitsPipe } from 'libs/electricaldomain/common/pipes/numberWithUnits.pipe';
import { Observable } from 'rxjs';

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
  
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly projectId: string;
  private readonly cableId: string;

  constructor(private cableFacade: CableFacade) {
    this.separateCpc$ = cableFacade.separateCpc$;
    this.separateCpcOpts$ = cableFacade.separateCpcOpts$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
    this.projectId = cableFacade.projectIdSignal();
    this.cableId = cableFacade.cableIdSignal();
  }

  onUpdateIsChecked(cpc: SeparateCpcConductor, checked: boolean){
    cpc.isUsed = checked;
    this.cableFacade.updateSeparateCpc(cpc);
    this.aptrinsicService.aptrinsicTrack(EVENT_SEPARATE_CIRCUIT_PROTECTIVE_CONDUCTOR_TOGGLED, { 
      projectId: this.projectId, 
      cableId: this.cableId,
      isChecked: checked });
  }

  onUpdateIsAuto(cpc: SeparateCpcConductor, isAuto: boolean){
    cpc.isAuto = !isAuto;
    this.cableFacade.updateSeparateCpc(cpc);
    this.aptrinsicService.aptrinsicTrack(EVENT_SEPARATE_CIRCUIT_PROTECTIVE_CONDUCTOR_MODE_TOGGLED, { 
      projectId: this.projectId, 
      cableId: this.cableId,
      isAuto: isAuto });
  }

  onUpdateSizeId(cpc: SeparateCpcConductor, event: MatSelectChange){
    cpc.sizeId = event.value;
    this.cableFacade.updateSeparateCpc(cpc);
  }

  getDisplayedSize(settings: SeparateCpcConductor | undefined, options: SeparateCpcConductorOptions | undefined): number {
    if( !settings || !options){
      return -1;
    }

    if (settings.isAuto && options.cpcSizeCalculationResults != null) {
      const sizeOption = options.sizeId.availableOptions.find((opt) => {
         return parseFloat(opt.displayValue) == options.cpcSizeCalculationResults.actualSize;
      });

      if(sizeOption != null){
        return sizeOption.value;
      }
    }
    return settings.sizeId;
  }
}

