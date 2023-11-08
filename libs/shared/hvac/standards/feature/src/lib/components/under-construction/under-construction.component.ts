import { Component } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
    selector: 'mep-hvac-standards-under-construction',
    templateUrl: './under-construction.component.html',
    styleUrls: ['./under-construction.component.scss'],
    standalone: true,
    imports: [TranslocoModule],
    providers: [
      {
        provide: TRANSLOCO_SCOPE,
        useFactory: featureScopeFactory,
        multi: true,
      }
    ]
})
export class UnderConstructionComponent
{}
