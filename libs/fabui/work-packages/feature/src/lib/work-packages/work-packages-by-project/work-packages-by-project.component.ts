import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs/operators';

@Component({
  selector: 'fabui-work-packages-by-project',
  imports: [],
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
