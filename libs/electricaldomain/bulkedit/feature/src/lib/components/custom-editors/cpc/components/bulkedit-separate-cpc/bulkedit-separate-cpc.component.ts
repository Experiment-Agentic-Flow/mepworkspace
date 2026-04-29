import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { CableFacade, SeparateCpcConductor, SeparateCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { NumberWithUnitsPipe } from 'libs/electricaldomain/common/pipes/numberWithUnits.pipe';
import { Observable } from 'rxjs';

defineCustomElements();

@Component({
  selector: 'bulkedit-separate-cpc',
    imports: [CommonModule, FormsModule, TranslocoDirective, OverrideButtonsComponent, MatSelectModule, NumberWithUnitsPipe],
    templateUrl: './bulkedit-separate-cpc.component.html',
    styleUrls: ['./bulkedit-separate-cpc.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BulkEditSeparateCpcComponent {

  separateCpc = input.required<SeparateCpcConductor | undefined>();
  separateCpcOpts = input.required<SeparateCpcConductorOptions | undefined>();
  isInputEnabledSignal: Signal<boolean>;
  
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly cableFacade: CableFacade = inject(CableFacade);

  constructor() {
    // this.separateCpc$ = this.cableFacade.separateCpc$;
    // this.separateCpcOpts$ = this.cableFacade.separateCpcOpts$;
    // this.isInputEnabledSignal = this.cableFacade.inputEnabledSignal;
  }

  onUpdateIsChecked(cpc: SeparateCpcConductor, checked: boolean){
    cpc.isUsed = checked;
    // this.cableFacade.updateSeparateCpc(cpc);
    // this.aptrinsicService.aptrinsicTrack(EVENT_ED_COMPONENT_CHANGE_CABLE, { 
    //   ComponentId: this.cableFacade.cableIdSignal(),
    //   IsSeparateConductorSelected: checked });
  }

  onUpdateIsAuto(cpc: SeparateCpcConductor, isAuto: boolean){
    cpc.isAuto = !isAuto;
    // this.cableFacade.updateSeparateCpc(cpc);
    // this.aptrinsicService.aptrinsicTrack(EVENT_ED_COMPONENT_CHANGE_CABLE, { 
    //   ComponentId: this.cableFacade.cableIdSignal(),
    //   IsAuto: isAuto });
  }

  onUpdateSizeId(cpc: SeparateCpcConductor, event: MatSelectChange){
    cpc.sizeId = event.value;
    //this.cableFacade.updateSeparateCpc(cpc);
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

