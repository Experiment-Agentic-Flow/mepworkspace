import { Component, ChangeDetectionStrategy } from '@angular/core';
import { featureScopeFactory } from '../../transloco.scope';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'mep-data-load-error',
  imports: [TranslocoModule],
  templateUrl: './data-load-error.component.html',
  styleUrl: './data-load-error.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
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
