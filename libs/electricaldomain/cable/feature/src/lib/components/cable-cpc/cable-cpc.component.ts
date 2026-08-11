import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade, Cpc, CpcOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { CableSheathedCpcComponent } from '../cable-sheathed-cpc/cable-sheathed-cpc.component';
import { CableArmouredCpcComponent } from '../cable-armoured-cpc/cable-armoured-cpc.component';
import { CableIntegralCpcComponent } from '../cable-integral-cpc/cable-integral-cpc.component';
import { CableSeparateCpcComponent } from '../cable-separate-cpc/cable-separate-cpc.component';
import { CableMetallicConduitCpcComponent } from '../cable-metallic-conduit-cpc/cable-metallic-conduit-cpc.component';
import { CableMetallicTrunkingCpcComponent } from '../cable-metallic-trunking-cpc/cable-metallic-trunking-cpc.component';
import { CableEarthCpcComponent } from '../cable-earth-cpc/cable-earth-cpc.component';
import { TranslocoDirective } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-cable-cpc',
  imports: [
    CommonModule,
    TranslocoDirective,
    FormsModule,
    CableSheathedCpcComponent,
    CableArmouredCpcComponent,
    CableIntegralCpcComponent,
    CableSeparateCpcComponent,
    CableMetallicConduitCpcComponent,
    CableMetallicTrunkingCpcComponent,
    CableEarthCpcComponent,
  ],
  templateUrl: './cable-cpc.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cable-cpc.component.scss'],
})
export class CableCpcComponent {
  cpc$: Observable<Cpc | undefined>;
  cpcOpts$: Observable<CpcOptions | undefined>;

  cpc: Cpc | null = null;
  cpcOpts: CpcOptions | null = null;

  isSepAndIntChecked: boolean = false;
  areNoneCheckedVar: boolean = false;

  constructor(private cableFacade: CableFacade) {
    this.cpc$ = cableFacade.cpc$;
    this.cpcOpts$ = cableFacade.cpcOpts$;

    cableFacade.cpcOpts$.pipe(takeUntilDestroyed()).subscribe((opts) => (this.cpcOpts = opts ?? null));

    cableFacade.cpc$.pipe(takeUntilDestroyed()).subscribe((cpc) => {
      this.cpc = cpc ?? null;

      let isValid: boolean = true;

      if (this.cpc && this.cpcOpts) {
        isValid = !(this.isSepIntError(this.cpc, this.cpcOpts) || this.areNoneCheckedError(this.cpc, this.cpcOpts));
      }

      cableFacade.updateCpcValidationErrors(isValid, 'CPC', 'cpc');
    });
  }

  isSepIntError(cpc: Cpc, cpcOpts: CpcOptions): boolean {
    this.isSepAndIntChecked = this.cableFacade.isSepAndIntChecked(cpc, cpcOpts);
    return this.isSepAndIntChecked;
  }

  areNoneCheckedError(cpc: Cpc, cpcOpts: CpcOptions): boolean {
    this.areNoneCheckedVar = this.cableFacade.areNoneChecked(cpc, cpcOpts);
    return this.areNoneCheckedVar;
  }
}
