import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableEntity, CableFacade, Cpc, CpcOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { CableSheathedCpcComponent } from '../cable-sheathed-cpc/cable-sheathed-cpc.component';
import { CableArmouredCpcComponent } from '../cable-armoured-cpc/cable-armoured-cpc.component';
import { CableIntegralCpcComponent } from '../cable-integral-cpc/cable-integral-cpc.component';
import { CableSeparateCpcComponent } from '../cable-separate-cpc/cable-separate-cpc.component';
import { CableMetallicConduitCpcComponent } from '../cable-metallic-conduit-cpc/cable-metallic-conduit-cpc.component';
import { CableMetallicTrunkingCpcComponent } from '../cable-metallic-trunking-cpc/cable-metallic-trunking-cpc.component';
import { CableEarthCpcComponent } from '../cable-earth-cpc/cable-earth-cpc.component';
import { TranslocoDirective } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'mep-cable-cpc',
  standalone: true,
  imports: [CommonModule,
    TranslocoDirective,
    FormsModule,
    CableSheathedCpcComponent,
    CableArmouredCpcComponent,
    CableIntegralCpcComponent,
    CableSeparateCpcComponent,
    CableMetallicConduitCpcComponent,
    CableMetallicTrunkingCpcComponent,
    CableEarthCpcComponent
  ],
  templateUrl: './cable-cpc.component.html',
  styleUrls: ['./cable-cpc.component.scss']
})
export class CableCpcComponent {

  cpc$: Observable<Cpc | undefined>;
  cpcOpts$: Observable<CpcOptions | undefined>;
  isSepAndIntChecked: boolean = false;
  areNoneChecked: boolean = false;
  constructor(private cableFacade: CableFacade, private store : Store<CableEntity>) {
    this.cpc$ = cableFacade.cpc$;
    this.cpcOpts$ = cableFacade.cpcOpts$;
  }
 
  isSepIntError(cpc: Cpc, cpcOpts: CpcOptions) : boolean {
    this.isSepAndIntChecked = this.cableFacade.isSepAndIntChecked(cpc, cpcOpts);
    return this.isSepAndIntChecked;
  }

  areNoneCheckedError(cpc: Cpc, cpcOpts: CpcOptions) : boolean {
    this.areNoneChecked = this.cableFacade.areNoneChecked(cpc, cpcOpts);
    return this.areNoneChecked;
  }

}