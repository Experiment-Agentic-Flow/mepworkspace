import { Component } from '@angular/core';
import { AssemblyPriceLaborGridComponent } from '../assembly-price-labor-grid/assembly-price-labor-grid.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-assembly-price-labor',
  templateUrl: './assembly-price-labor.component.html',
  styleUrls: ['./assembly-price-labor.component.scss'],
  standalone: true,
  imports: [
    TranslocoModule,
    AssemblyPriceLaborGridComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class AssemblyPriceLaborComponent {
  constructor() {}
}
