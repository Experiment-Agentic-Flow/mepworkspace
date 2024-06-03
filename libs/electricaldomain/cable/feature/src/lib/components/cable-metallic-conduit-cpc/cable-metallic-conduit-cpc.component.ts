import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericCpcConductor, GenericCpcConductorOptions, CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { TranslocoDirective } from '@ngneat/transloco';
import { FormsModule } from '@angular/forms';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

defineCustomElements();
@Component({
  selector: 'mep-cable-metallic-conduit-cpc',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-metallic-conduit-cpc.component.html',
  styleUrls: ['./cable-metallic-conduit-cpc.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})


export class CableMetallicConduitCpcComponent {
  metallicConduitCpc$: Observable<GenericCpcConductor | undefined>;
  metallicConduitCpcOpts$: Observable<GenericCpcConductorOptions | undefined>;

  constructor(private cableFacade: CableFacade) {
    this.metallicConduitCpc$ = cableFacade.metallicConduitCpc$;
    this.metallicConduitCpcOpts$ = cableFacade.metallicConduitCpcOpts$;
  }

  updateMetallicConduitCpc(metallicConduitCpc: GenericCpcConductor, isChecked: boolean) : void {
    metallicConduitCpc.isUsed = isChecked;
    this.cableFacade.updateMetallicConduitCpc(metallicConduitCpc);
  }
}
