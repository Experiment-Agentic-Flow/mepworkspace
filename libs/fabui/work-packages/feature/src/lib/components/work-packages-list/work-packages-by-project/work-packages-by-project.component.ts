import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { map } from 'rxjs/operators';
import { WorkPackagesGridComponent } from '../work-packages-grid/work-packages-grid.component';

@Component({
  selector: 'fabui-work-packages-by-project',
  standalone: true,
  imports: [TranslocoModule, WorkPackagesGridComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-packages-by-project.component.html',
  styleUrls: ['./work-packages-by-project.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesByProjectComponent {
  private readonly route = inject(ActivatedRoute);
  readonly projectId = toSignal(
    this.route.paramMap.pipe(map(p => p.get('projectId') ?? '')),
    { initialValue: '' }
  );
}
