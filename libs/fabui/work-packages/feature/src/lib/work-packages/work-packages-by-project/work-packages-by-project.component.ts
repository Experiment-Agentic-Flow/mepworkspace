import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'fabui-work-packages-by-project',
  imports: [],
  templateUrl: './work-packages-by-project.component.html',
  styleUrls: ['./work-packages-by-project.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesByProjectComponent {
  constructor(private readonly route: ActivatedRoute) {}

  get projectId(): string {
    return this.route.snapshot.paramMap.get('projectId') ?? '';
  }
}
