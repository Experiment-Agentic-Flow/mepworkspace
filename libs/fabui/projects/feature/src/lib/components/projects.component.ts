/*
  Entry point component for the Projects feature, route at '/projects'.
  Manages the display and selection of projects within the application.

  !!! implement as needed !!!
*/

import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterOutlet } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-projects',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsComponent {
  
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly transloco = inject(TranslocoService);

  private readonly routeParams = toSignal(this.route.params, { initialValue: {} as Params });
  private readonly activeProjectId = signal<string | null>(null);

  protected readonly selectedProjectId = this.activeProjectId.asReadonly();

  private readonly routeWatcher = effect(() => {
    this.handleRouteParams(this.routeParams());
  });

  protected handleRouteParams(params: Params): void {
    if (!params) {
      this.activeProjectId.set(null);
      return;
    }

    const projectId = typeof params['projectId'] === 'string' ? params['projectId'] : null;
    this.activeProjectId.set(projectId);
  }

  protected selectProject(projectId: string | null): void {
    if (projectId) {
      void this.router.navigate([projectId], {
        relativeTo: this.route,
        queryParamsHandling: 'preserve',
      });
      return;
    }

    void this.router.navigate(['../'], {
      relativeTo: this.route,
      queryParamsHandling: 'preserve',
    });
  }

  protected navigateToOverview(): void {
    this.selectProject(null);
  }
}
