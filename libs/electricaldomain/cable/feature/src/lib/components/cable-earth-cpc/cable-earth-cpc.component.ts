import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericCpcConductor, GenericCpcConductorOptions, CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@ngneat/transloco';
defineCustomElements();

@Component({
  selector: 'mep-cable-earth-cpc',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-earth-cpc.component.html',
  styleUrls: ['./cable-earth-cpc.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableEarthCpcComponent {
  earthCpc$: Observable<GenericCpcConductor | undefined>;
  earthCpcOpts$: Observable<GenericCpcConductorOptions | undefined>;

  constructor(private cableFacade: CableFacade) {
    this.earthCpc$ = cableFacade.earthCpc$;
    this.earthCpcOpts$ = cableFacade.earthCpcOpts$;
  }

  updateEarthCpc(earthCpc: GenericCpcConductor, isChecked: boolean) : void {
    earthCpc.isUsed = isChecked;
    this.cableFacade.updateEarthCpc(earthCpc);
  }
}
