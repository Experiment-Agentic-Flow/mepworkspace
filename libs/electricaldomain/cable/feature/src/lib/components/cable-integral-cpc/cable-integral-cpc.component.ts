import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { CableFacade, GenericCpcConductor, IntegralCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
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

  constructor(private cableFacade: CableFacade) {
    this.integralCpc$ = cableFacade.integralCpc$;
    this.integralCpcOpts$ = cableFacade.integralCpcOpts$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  updateIntegralCpc(integralCpc: GenericCpcConductor, isChecked: boolean) : void {
    integralCpc.isUsed = isChecked;
    this.cableFacade.updateIntegralCpc(integralCpc);
  }
}