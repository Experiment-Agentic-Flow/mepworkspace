import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { GenericCpcConductor, GenericCpcConductorOptions, CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'bulkedit-metallic-trunking-cpc',
    imports: [CommonModule, FormsModule, TranslocoDirective],
    templateUrl: './bulkedit-metallic-trunking-cpc.component.html',
    styleUrls: ['./bulkedit-metallic-trunking-cpc.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BulkEditMetallicTrunkingCpcComponent {
  metallicTrunkingCpc = input.required<GenericCpcConductor | undefined>();
  metallicTrunkingCpcOpts = input.required<GenericCpcConductorOptions | undefined>();
  isInputEnabledSignal: Signal<boolean>; 

  constructor(private cableFacade: CableFacade) {
    // this.metallicTrunkingCpc$ = cableFacade.metallicTrunkingCpc$;
    // this.metallicTrunkingCpcOpts$ = cableFacade.metallicTrunkingCpcOpts$;
    // this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  updateMetallicTrunkingCpc(metallicTrunkingCpc: GenericCpcConductor, isChecked: boolean) : void {
    metallicTrunkingCpc.isUsed = isChecked;
    //this.cableFacade.updateMetallicTrunkingCpc(metallicTrunkingCpc);
  }
}
