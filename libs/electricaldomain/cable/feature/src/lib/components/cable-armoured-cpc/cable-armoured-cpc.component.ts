import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CableFacade, GenericCpcConductor, GenericCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { EVENT_ARMOURED_CIRCUIT_PROTECTIVE_CONDUCTOR_TOGGLED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { Observable } from 'rxjs';

defineCustomElements();

@Component({
    selector: 'mep-cable-armoured-cpc',
    imports: [CommonModule, FormsModule, TranslocoDirective],
    templateUrl: './cable-armoured-cpc.component.html',
    styleUrls: ['./cable-armoured-cpc.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableArmouredCpcComponent {
  armouredCpc$: Observable<GenericCpcConductor | undefined>;
  armouredCpcOpts$: Observable<GenericCpcConductorOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly projectId: string;
  private readonly cableId: string;

  constructor(private cableFacade: CableFacade) {
    this.armouredCpc$ = cableFacade.armouredCpc$;
    this.armouredCpcOpts$ = cableFacade.armouredCpcOpts$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
    this.projectId = cableFacade.projectIdSignal();
    this.cableId = cableFacade.cableIdSignal();
  }

  updateArmouredCpc(armouredCpc: GenericCpcConductor, isChecked: boolean) : void {
    armouredCpc.isUsed = isChecked;
    this.cableFacade.updateArmouredCpc(armouredCpc);
    this.aptrinsicService.aptrinsicTrack(EVENT_ARMOURED_CIRCUIT_PROTECTIVE_CONDUCTOR_TOGGLED, { 
      projectId: this.projectId, 
      cableId: this.cableId,
      isChecked: isChecked });
  }
}
