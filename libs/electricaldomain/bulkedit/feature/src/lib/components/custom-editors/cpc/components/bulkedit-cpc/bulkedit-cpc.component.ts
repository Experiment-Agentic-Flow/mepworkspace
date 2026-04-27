import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade, Cpc, CpcOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { TranslocoDirective } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BulkEditMetallicConduitCpcComponent } from '../bulkedit-metallic-conduit-cpc/bulkedit-metallic-conduit-cpc.component';
import { BulkEditArmouredCpcComponent } from '../bulkedit-armoured-cpc/bulkedit-armoured-cpc.component';
import { BulkEditEarthCpcComponent } from '../bulkedit-earth-cpc/bulkedit-earth-cpc.component';
import { BulkEditIntegralCpcComponent } from '../bulkedit-integral-cpc/bulkedit-integral-cpc.component';
import { BulkEditMetallicTrunkingCpcComponent } from '../bulkedit-metallic-trunking-cpc/bulkedit-metallic-trunking-cpc.component';
import { BulkEditSeparateCpcComponent } from '../bulkedit-separate-cpc/bulkedit-separate-cpc.component';
import { BulkEditSheathedCpcComponent } from '../bulkedit-sheathed-cpc/bulkedit-sheathed-cpc.component';

@Component({
  selector: 'bulkedit-cpc',
    imports: [CommonModule,
        TranslocoDirective,
        FormsModule,
        BulkEditSheathedCpcComponent,
        BulkEditArmouredCpcComponent,
        BulkEditIntegralCpcComponent,
        BulkEditSeparateCpcComponent,
        BulkEditMetallicConduitCpcComponent,
        BulkEditMetallicTrunkingCpcComponent,
        BulkEditEarthCpcComponent
    ],
    templateUrl: './bulkedit-cpc.component.html',
    styleUrls: ['./bulkedit-cpc.component.scss']
})
export class BulkEditCpcComponent {

  cpc$: Observable<Cpc | undefined>;
  cpcOpts$: Observable<CpcOptions | undefined>;

  cpc: Cpc | null = null;
  cpcOpts: CpcOptions | null = null;

  isSepAndIntChecked: boolean = false;
  areNoneCheckedVar: boolean = false;

  constructor(private cableFacade: CableFacade) {
    this.cpc$ = cableFacade.cpc$;
    this.cpcOpts$ = cableFacade.cpcOpts$;

    cableFacade.cpcOpts$.pipe(takeUntilDestroyed()).subscribe(opts => this.cpcOpts = opts ?? null);

    cableFacade.cpc$.pipe(takeUntilDestroyed()).subscribe(cpc => {
      this.cpc = cpc ?? null;

      let isValid: boolean = true;

      if (this.cpc && this.cpcOpts) {
        isValid = !(this.isSepIntError(this.cpc, this.cpcOpts) || this.areNoneCheckedError(this.cpc, this.cpcOpts));
      }

      cableFacade.updateCpcValidationErrors(isValid, "CPC", "cpc");
    });
  }
 
  isSepIntError(cpc: Cpc, cpcOpts: CpcOptions) : boolean {
    this.isSepAndIntChecked = this.cableFacade.isSepAndIntChecked(cpc, cpcOpts);
    return this.isSepAndIntChecked;
  }

  areNoneCheckedError(cpc: Cpc, cpcOpts: CpcOptions) : boolean {
    this.areNoneCheckedVar = this.cableFacade.areNoneChecked(cpc, cpcOpts);
    return this.areNoneCheckedVar;
  }

}