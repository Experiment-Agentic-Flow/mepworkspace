import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, effect, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterModule, UrlTree } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, UpdateProjectRequest } from '@hcworkspace/fabui/projects/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { ProjectEditorBasicsComponent } from '../project-editor-basics/project-editor-basics.component';
import { ProjectEditorIntegrationsComponent } from '../project-editor-integrations/project-editor-integrations.component';
import {
  ProjectEditorMenuComponent,
  ProjectEditorTab,
  ProjectEditorTabId,
} from '../project-editor-menu/project-editor-menu.component';
import { ProjectEditorSiteAddressComponent } from '../project-editor-site-address/project-editor-site-address.component';
import { ProjectEditorTagsComponent } from '../project-editor-tags/project-editor-tags.component';
import { buildReturnUrlLink, getReturnUrlParam } from '../../../return-url.helper';

import { ModusWcButton, ModusWcIcon, ModusWcSkeleton } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiLayoutComponent, FabuiModusWcModal } from '@hcworkspace/fabui/shared/common/ui';

@Component({
  selector: 'fabui-project-editor',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    ProjectEditorMenuComponent,
    ProjectEditorBasicsComponent,
    ProjectEditorSiteAddressComponent,
    ProjectEditorIntegrationsComponent,
    ProjectEditorTagsComponent,
    ModusWcButton,
    ModusWcIcon,
    ModusWcSkeleton,
    FabuiLayoutComponent,
    FabuiModusWcModal,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-editor.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-editor.component.scss'],
})
export class ProjectEditorComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly projectsFacade = inject(ProjectsFacade);

  readonly tabs: ProjectEditorTab[] = [
    { id: 'basics', groupId: 'projectDetails', labelKey: 'projects.editor.menu.basics' },
    { id: 'siteAddress', groupId: 'projectDetails', labelKey: 'projects.editor.menu.siteAddress' },
    { id: 'integrations', groupId: 'projectDetails', labelKey: 'projects.editor.menu.integrations' },
    { id: 'tags', groupId: 'projectDetails', labelKey: 'projects.editor.menu.tags' },
    //{ id: 'notifications', groupId: 'advanced', labelKey: 'projects.editor.menu.notifications' },
  ];

  readonly projectId = signal<string | null>(null);
  readonly project = signal<Project | null>(null);
  readonly draft = signal<Partial<Project>>({});
  readonly activeTab = signal<ProjectEditorTabId>('basics');
  readonly syncingFromUrl = signal(false);
  readonly returnUrl = signal<string | null>(null);
  readonly loading = signal(false);
  readonly error = signal<unknown | null>(null);
  readonly deleteConfirmOpen = signal(false);
  //--- in edit mode - all forms should be valid by default, update validity of each tab as values are being edited.
  //--- we can have projects in invalid states (ex: with values that don't exist in picklists anymore)
  //--- that's ok - wrong values will be rejected by the api and messages will be shown to users.
  readonly tabValidity = signal<Record<ProjectEditorTabId, boolean>>({
    basics: true,
    siteAddress: true,
    integrations: true,
    tags: true,
    //notifications: true,
  });

  readonly canSave = computed(() => {
    const validity = this.tabValidity();
    return (
      !!this.projectId() &&
      !this.loading() &&
      validity.basics &&
      validity.siteAddress &&
      validity.integrations &&
      validity.tags
    );
  });

  readonly canDelete = computed(() => {
    return !!this.projectId() && !this.loading();
  });

  readonly hasChanges = computed(() => {
    const original = this.project();
    const current = this.draft();
    if (!original) {
      return false;
    }
    const originalPayload = this.buildUpdateRequest(original, { ...original });
    const currentPayload = this.buildUpdateRequest(original, current);
    return JSON.stringify(originalPayload) !== JSON.stringify(currentPayload);
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('projectId');
      if (!id || id === this.projectId()) {
        return;
      }
      this.projectId.set(id);
      this.projectsFacade.getProjectById(id, 'project-editor');
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.syncingFromUrl.set(true);
      const tab = params.get('tab');
      const returnUrl = getReturnUrlParam(params);
      this.activeTab.set(this.isTabId(tab) ? tab : 'basics');
      if (returnUrl !== this.returnUrl()) {
        this.returnUrl.set(returnUrl);
      }
      queueMicrotask(() => this.syncingFromUrl.set(false));
    });

    effect(() => {
      if (this.syncingFromUrl()) {
        return;
      }

      const queryParams: Params = {
        tab: this.activeTab() !== 'basics' ? this.activeTab() : null,
      };

      this.router.navigate([], {
        relativeTo: this.route,
        queryParams,
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    });

    this.projectsFacade.selectedProjectLoading$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((loading) => this.loading.set(loading));

    this.projectsFacade.loading$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((loading) => this.loading.set(loading));

    this.projectsFacade.error$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((error) => this.error.set(error ?? null));

    this.projectsFacade.selectedProject$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((project) => {
      const currentId = this.projectId();
      if (!project || !currentId || project.id !== currentId) {
        return;
      }
      this.project.set(project);
      this.draft.set({ ...project });
    });

    this.projectsFacade.updateProjectSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((action) => {
      const updated = action?.project;
      if (!updated || updated.id !== this.projectId()) {
        return;
      }
      this.project.set(updated);
      this.draft.set({ ...updated });
    });

    this.projectsFacade.deleteProjectSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((action) => {
      if (!action?.id || action.id !== this.projectId()) {
        return;
      }
      this.router.navigate(['/projects']);
    });
  }

  onTabChange(tabId: ProjectEditorTabId): void {
    this.activeTab.set(tabId);
  }

  onDraftChange(partial: Partial<Project>): void {
    if (!partial) {
      return;
    }
    this.draft.update((current) => ({ ...current, ...partial }));
  }

  onValidityChange(tabId: ProjectEditorTabId, isValid: boolean): void {
    this.tabValidity.update((current) => ({ ...current, [tabId]: isValid }));
  }

  resetDraft(): void {
    const original = this.project();
    if (!original) {
      return;
    }
    this.draft.set({ ...original, tags: original.tags ? [...original.tags] : [] });
  }

  saveProject(): void {
    const id = this.projectId();
    if (!id || !this.canSave()) {
      return;
    }
    const request = this.buildUpdateRequest(this.project(), this.draft());
    this.projectsFacade.updateProject(id, request, 'projects.project-update');
  }

  requestDelete(): void {
    if (!this.canDelete()) {
      return;
    }
    this.deleteConfirmOpen.set(true);
  }

  cancelDelete(): void {
    this.deleteConfirmOpen.set(false);
  }

  confirmDelete(): void {
    this.deleteConfirmOpen.set(false);
    this.deleteProject();
  }

  deleteProject(): void {
    const id = this.projectId();
    if (!id) {
      return;
    }
    this.projectsFacade.deleteProject(id, 'projects.project-delete');
  }

  backLink(): UrlTree | string[] {
    return buildReturnUrlLink(this.router, this.returnUrl());
  }

  navigateBack(): void {
    const link = this.backLink();
    if (link instanceof UrlTree) {
      this.router.navigateByUrl(link);
      return;
    }
    this.router.navigate(link);
  }

  private buildUpdateRequest(_base: Project | null, draft: Partial<Project>): UpdateProjectRequest {
    const payload = {
      description: draft.description ?? null,
      name: draft.name ?? null,
      sequence: draft.sequence ?? null,
      status: draft.status ?? null,
      startDate: this.toDateOnly(draft.startDate),
      color: draft.color ?? null,
      company: draft.company ?? null,
      jobsiteAddress: draft.jobsiteAddress ?? null,
      notes: draft.notes ?? null,
      number: draft.number ?? null,
      prefix: draft.prefix ?? null,
      projectPhoto: draft.projectPhoto ?? null,
      projectType: draft.projectType ?? null,
      estimatedCompletion: this.toDateOnly(draft.estimatedCompletion),
      actualCompletion: this.toDateOnly(draft.actualCompletion),
      suffix: draft.suffix ?? null,
      tags: draft.tags ?? null,
      trimbleConnect: draft.trimbleConnect ?? null,
      projectManagement: draft.projectManagement ?? null,
      generalContractor: draft.generalContractor ?? null,
    };

    return payload;
  }

  private isTabId(value: string | null): value is ProjectEditorTabId {
    return value === 'basics' || value === 'siteAddress' || value === 'integrations' || value === 'tags';
  }

  private toDateOnly(value: string | null | undefined): string | null {
    if (!value) {
      return null;
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return value;
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return null;
    }

    const year = parsed.getUTCFullYear();
    const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
    const day = String(parsed.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
