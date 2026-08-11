import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  GenericCpcConductor,
  GenericCpcConductorOptions,
  CableFacade,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-cable-metallic-trunking-cpc',
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-metallic-trunking-cpc.component.html',
  styleUrls: ['./cable-metallic-trunking-cpc.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CableMetallicTrunkingCpcComponent {
  metallicTrunkingCpc$: Observable<GenericCpcConductor | undefined>;
  metallicTrunkingCpcOpts$: Observable<GenericCpcConductorOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    this.metallicTrunkingCpc$ = cableFacade.metallicTrunkingCpc$;
    this.metallicTrunkingCpcOpts$ = cableFacade.metallicTrunkingCpcOpts$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  updateMetallicTrunkingCpc(metallicTrunkingCpc: GenericCpcConductor, isChecked: boolean): void {
    metallicTrunkingCpc.isUsed = isChecked;
    this.cableFacade.updateMetallicTrunkingCpc(metallicTrunkingCpc);
  }
}
