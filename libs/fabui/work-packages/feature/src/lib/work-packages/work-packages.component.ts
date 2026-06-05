import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../transloco.scope';
import { WorkPackagesGridComponent } from './work-packages-grid/work-packages-grid.component';

@Component({
  selector: 'fabui-work-packages',
  standalone: true,
  imports: [CommonModule, TranslocoModule, WorkPackagesGridComponent],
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
export class WorkPackagesComponent {
}
