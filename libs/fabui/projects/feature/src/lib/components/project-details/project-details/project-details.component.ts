import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/model';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { ModusWcIcon, ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  imports: [CommonModule, TranslocoModule, RouterModule, ModusWcIcon, ModusWcButton],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent {
  private readonly projectsFacade = inject(ProjectsFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly projectId = signal<string | null>(null);
  readonly project = signal<Project | null>(null);
  readonly loading = signal(false);
  readonly error = signal<unknown | null>(null);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('projectId');
      if (!id || id === this.projectId()) {
        return;
      }
      this.projectId.set(id);
      this.projectsFacade.getProjectById(id, 'project-details');
    });

    this.projectsFacade.selectedProjectLoading$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((loading) => this.loading.set(loading));

    this.projectsFacade.error$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((error) => this.error.set(error ?? null));

    this.projectsFacade.selectedProject$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((project) => {
        const currentId = this.projectId();
        if (!project || !currentId || project.id !== currentId) {
          return;
        }
        this.project.set(project);
      });
  }

}