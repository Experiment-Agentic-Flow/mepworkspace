import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { featureScopeFactory } from '../../transloco.scope';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@Component({
  selector: 'mep-data-load-error-component',
  standalone: true,
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule],
  templateUrl: './data-load-error.component.html',
  styleUrl: './data-load-error.component.scss',
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class DataLoadErrorComponent {
  constructor() {}
}
