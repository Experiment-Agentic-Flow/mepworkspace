import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@jsverse/transloco';

import { AssemblyPriceLaborGridComponent } from '../assembly-price-labor-grid/assembly-price-labor-grid.component';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-assembly-price-labor',
  templateUrl: './assembly-price-labor.component.html',
  styleUrls: ['./assembly-price-labor.component.scss'],
  imports: [TranslocoDirective, AssemblyPriceLaborGridComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class AssemblyPriceLaborComponent {}
