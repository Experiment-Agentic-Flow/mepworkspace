import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericCpcConductor, GenericCpcConductorOptions, CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
defineCustomElements();

@Component({
    selector: 'bulkedit-earth-cpc',
    imports: [CommonModule, FormsModule, TranslocoDirective],
    templateUrl: './bulkedit-earth-cpc.component.html',
    styleUrls: ['./bulkedit-earth-cpc.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BulkEditEarthCpcComponent {
  earthCpc = input.required<GenericCpcConductor | undefined>();
  earthCpcOpts = input.required<GenericCpcConductorOptions | undefined>();
  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    // this.earthCpc$ = cableFacade.earthCpc$;
    // this.earthCpcOpts$ = cableFacade.earthCpcOpts$;
    // this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  updateEarthCpc(earthCpc: GenericCpcConductor, isChecked: boolean) : void {
    earthCpc.isUsed = isChecked;
    this.cableFacade.updateEarthCpc(earthCpc);
  }
}
