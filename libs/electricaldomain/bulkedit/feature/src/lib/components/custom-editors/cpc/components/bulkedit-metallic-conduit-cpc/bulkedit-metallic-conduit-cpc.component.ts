import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericCpcConductor, GenericCpcConductorOptions, CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { TranslocoDirective } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

defineCustomElements();
@Component({
  selector: 'bulkedit-metallic-conduit-cpc',
    imports: [CommonModule, FormsModule, TranslocoDirective],
    templateUrl: './bulkedit-metallic-conduit-cpc.component.html',
    styleUrls: ['./bulkedit-metallic-conduit-cpc.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})


export class BulkEditMetallicConduitCpcComponent {
  metallicConduitCpc = input.required<GenericCpcConductor | undefined>();
  metallicConduitCpcOpts = input.required<GenericCpcConductorOptions | undefined>();
  isInputEnabledSignal: Signal<boolean>; 

  constructor(private cableFacade: CableFacade) {
    // this.metallicConduitCpc$ = cableFacade.metallicConduitCpc$;
    // this.metallicConduitCpcOpts$ = cableFacade.metallicConduitCpcOpts$;
    // this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  updateMetallicConduitCpc(metallicConduitCpc: GenericCpcConductor, isChecked: boolean) : void {
    metallicConduitCpc.isUsed = isChecked;
    //this.cableFacade.updateMetallicConduitCpc(metallicConduitCpc);
  }
}
