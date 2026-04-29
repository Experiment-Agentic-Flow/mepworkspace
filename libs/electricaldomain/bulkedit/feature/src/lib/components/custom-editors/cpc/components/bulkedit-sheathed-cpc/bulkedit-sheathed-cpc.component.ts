import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { CableFacade, GenericCpcConductor, GenericCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
defineCustomElements();

@Component({
  selector: 'bulkedit-sheathed-cpc',
    imports: [CommonModule, FormsModule, TranslocoDirective],
    templateUrl: './bulkedit-sheathed-cpc.component.html',
    styleUrls: ['./bulkedit-sheathed-cpc.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BulkEditSheathedCpcComponent {

  sheathedCpc = input.required<GenericCpcConductor | undefined>();
  sheathedCpcOpts = input.required<GenericCpcConductorOptions | undefined>();
  isInputEnabledSignal: Signal<boolean>; 

  constructor(private cableFacade: CableFacade) {
    // this.sheathedCpc$ = cableFacade.sheathedCpc$;
    // this.sheathedCpcOpts$ = cableFacade.sheathedCpcOpts$;
    // this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  updateSheathedCpc(sheathedCpc: GenericCpcConductor, isChecked: boolean) : void {
    sheathedCpc.isUsed = isChecked;
    //this.cableFacade.updateSheathedCpc(sheathedCpc);
  }

}
