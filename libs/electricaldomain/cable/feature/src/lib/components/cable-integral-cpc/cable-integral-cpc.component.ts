import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CableFacade, GenericCpcConductor, IntegralCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { EVENT_INTEGRAL_CIRCUIT_PROTECTIVE_CONDUCTOR_TOGGLED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { Observable } from 'rxjs';

defineCustomElements();

@Component({
    selector: 'mep-cable-integral-cpc',
    imports: [CommonModule, FormsModule, TranslocoDirective],
    templateUrl: './cable-integral-cpc.component.html',
    styleUrls: ['./cable-integral-cpc.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableIntegralCpcComponent {
  integralCpc$: Observable<GenericCpcConductor | undefined>;
  integralCpcOpts$: Observable<IntegralCpcConductorOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly projectId: string;
  private readonly cableId: string;

  constructor(private cableFacade: CableFacade) {
    this.integralCpc$ = cableFacade.integralCpc$;
    this.integralCpcOpts$ = cableFacade.integralCpcOpts$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
    this.projectId = cableFacade.projectIdSignal();
    this.cableId = cableFacade.cableIdSignal();
  }

  updateIntegralCpc(integralCpc: GenericCpcConductor, isChecked: boolean) : void {
    integralCpc.isUsed = isChecked;
    this.cableFacade.updateIntegralCpc(integralCpc);
    this.aptrinsicService.aptrinsicTrack(EVENT_INTEGRAL_CIRCUIT_PROTECTIVE_CONDUCTOR_TOGGLED, { 
      projectId: this.projectId, 
      cableId: this.cableId,
      isChecked: isChecked });
  }
}