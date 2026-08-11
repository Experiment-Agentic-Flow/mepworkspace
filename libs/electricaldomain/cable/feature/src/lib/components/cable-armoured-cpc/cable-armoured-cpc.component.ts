import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  CableFacade,
  GenericCpcConductor,
  GenericCpcConductorOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { Observable } from 'rxjs';

defineCustomElements();

@Component({
  selector: 'mep-cable-armoured-cpc',
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-armoured-cpc.component.html',
  styleUrls: ['./cable-armoured-cpc.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CableArmouredCpcComponent {
  armouredCpc$: Observable<GenericCpcConductor | undefined>;
  armouredCpcOpts$: Observable<GenericCpcConductorOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly cableFacade: CableFacade = inject(CableFacade);

  constructor() {
    this.armouredCpc$ = this.cableFacade.armouredCpc$;
    this.armouredCpcOpts$ = this.cableFacade.armouredCpcOpts$;
    this.isInputEnabledSignal = this.cableFacade.inputEnabledSignal;
  }

  updateArmouredCpc(armouredCpc: GenericCpcConductor, isChecked: boolean): void {
    armouredCpc.isUsed = isChecked;
    this.cableFacade.updateArmouredCpc(armouredCpc);
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_COMPONENT_CHANGE_CABLE, {
      ComponentId: this.cableFacade.cableIdSignal(),
      IsArmouredSelected: isChecked,
    });
  }
}
