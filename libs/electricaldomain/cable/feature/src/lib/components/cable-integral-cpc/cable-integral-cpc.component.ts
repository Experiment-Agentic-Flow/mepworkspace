import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  CableFacade,
  GenericCpcConductor,
  IntegralCpcConductorOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { Observable } from 'rxjs';

defineCustomElements();

@Component({
  selector: 'mep-cable-integral-cpc',
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-integral-cpc.component.html',
  styleUrls: ['./cable-integral-cpc.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CableIntegralCpcComponent {
  integralCpc$: Observable<GenericCpcConductor | undefined>;
  integralCpcOpts$: Observable<IntegralCpcConductorOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly cableFacade: CableFacade = inject(CableFacade);

  constructor() {
    this.integralCpc$ = this.cableFacade.integralCpc$;
    this.integralCpcOpts$ = this.cableFacade.integralCpcOpts$;
    this.isInputEnabledSignal = this.cableFacade.inputEnabledSignal;
  }

  updateIntegralCpc(integralCpc: GenericCpcConductor, isChecked: boolean): void {
    integralCpc.isUsed = isChecked;
    this.cableFacade.updateIntegralCpc(integralCpc);
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_COMPONENT_CHANGE_CABLE, {
      ComponentId: this.cableFacade.cableIdSignal(),
      IsIntegralSelected: isChecked,
    });
  }
}
