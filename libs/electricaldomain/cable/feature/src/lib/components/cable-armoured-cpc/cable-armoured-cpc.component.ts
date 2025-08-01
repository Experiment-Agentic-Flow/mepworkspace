import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { GenericCpcConductor, GenericCpcConductorOptions, CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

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

  constructor(private cableFacade: CableFacade) {
    this.armouredCpc$ = cableFacade.armouredCpc$;
    this.armouredCpcOpts$ = cableFacade.armouredCpcOpts$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  updateArmouredCpc(armouredCpc: GenericCpcConductor, isChecked: boolean) : void {
    armouredCpc.isUsed = isChecked;
    this.cableFacade.updateArmouredCpc(armouredCpc);
  }
}
