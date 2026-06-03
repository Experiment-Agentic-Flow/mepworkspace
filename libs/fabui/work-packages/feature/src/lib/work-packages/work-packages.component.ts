import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../transloco.scope';

@Component({
  selector: 'fabui-work-packages',
  standalone: true,
  imports: [TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-packages.component.html',
  styleUrls: ['./work-packages.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesComponent {}
