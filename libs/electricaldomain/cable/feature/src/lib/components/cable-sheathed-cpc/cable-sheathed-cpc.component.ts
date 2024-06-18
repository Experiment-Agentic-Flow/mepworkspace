import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { CableFacade, GenericCpcConductor, GenericCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@ngneat/transloco';
defineCustomElements();

@Component({
  selector: 'mep-cable-sheathed-cpc',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-sheathed-cpc.component.html',
  styleUrls: ['./cable-sheathed-cpc.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]

})
export class CableSheathedCpcComponent {

  sheathedCpc$: Observable<GenericCpcConductor | undefined>;
  sheathedCpcOpts$: Observable<GenericCpcConductorOptions | undefined>;

  constructor(private cableFacade: CableFacade) {
    this.sheathedCpc$ = cableFacade.sheathedCpc$;
    this.sheathedCpcOpts$ = cableFacade.sheathedCpcOpts$;
  }

  updateSheathedCpc(sheathedCpc: GenericCpcConductor, isChecked: boolean) : void {
    sheathedCpc.isUsed = isChecked;
    this.cableFacade.updateSheathedCpc(sheathedCpc);
  }

}
