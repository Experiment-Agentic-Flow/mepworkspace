import { Component, input, output, signal, computed, inject, effect } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { ProjectModelsListComponent } from '@hcworkspace/fabui/project-models/feature';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { ModusWcButton, ModusWcIcon, ModusWcBadge } from '@trimble-oss/moduswebcomponents-angular';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'fabui-project-models',
  standalone: true,
  imports: [ProjectModelsListComponent, FabuiLayoutComponent, ModusWcButton, ModusWcIcon, ModusWcBadge, TranslocoModule],
  providers: [{ provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true }],
  templateUrl: './project-models.component.html',
  styleUrl: './project-models.component.scss',
})
export class ProjectModelsComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly projectId = input<string | null>(null);

  private readonly modelIdParam = toSignal(
    this.route.queryParamMap.pipe(map(params => params.get('modelId')))
  );

  protected readonly modelCounts = signal<{ fabrication: number; other: number; total: number }>({ fabrication: 0, other: 0, total: 0 });
  //--- this is a signal to keep track of the loaded model IDs in the 3D viewer context
  //--- it will be updated when models are loaded or unloaded, and can be used to determine which models are currently loaded in the viewer
  protected readonly loadedModelIds = signal<string[]>([]);
  protected readonly modelCountsLabel = computed(() => {
    const { fabrication, other, total } = this.modelCounts();
    //return total > 0 ? `${fabrication} / ${total}` : '0';
    return total > 0 ? `${total}` : '0';
  });

  public readonly context = input<'project-dashboard' | 'project-viewer-3d'>();

  //--- setup as needed...
  protected readonly groupActions = computed(() => {
    switch (this.context()) {
      case 'project-viewer-3d':
        return [
          {
            groupId: 'fabrication' as const,
            actions: [
              { id: 'link', display: false },
              { id: 'load', display: true },
              { id: 'unload', display: false },
              { id: 'ingest', display: false },
              { id: 'menu', display: false, menuItems: [{ id: 'ingest', display: false }] },
            ],
          },
          {
            groupId: 'other' as const,
            actions: [
              { id: 'link', display: false },
              { id: 'load', display: true },
              { id: 'unload', display: false },
              { id: 'ingest', display: false },
              { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: true }] },
            ],
          },
        ];
      case 'project-dashboard':
      default:
        return [
          {
            groupId: 'fabrication' as const,
            actions: [
              { id: 'link', display: true },
              { id: 'load', display: false },
              { id: 'unload', display: false },
              { id: 'ingest', display: false },
              { id: 'menu', display: false, menuItems: [{ id: 'ingest', display: false }] },
            ],
          },
          {
            groupId: 'other' as const,
            actions: [
              { id: 'link', display: true },
              { id: 'load', display: false },
              { id: 'unload', display: false },
              { id: 'ingest', display: false },
              { id: 'menu', display: false, menuItems: [{ id: 'ingest', display: false }] },
            ],
          },
        ];
    }
  });

  constructor() {
    effect(() => {
      //--- modelId from url (dashboard) - set initial loadedModelIds if in project-viewer-3d context
      if (this.context() !== 'project-viewer-3d') return;
      const raw = this.modelIdParam() ?? '';
      this.loadedModelIds.set(raw ? raw.split(',').filter(id => id.length > 0) : []);
    });
  }

  //--- at this point I don't know if we need to emit the modelActionTriggered event to the parent component, so I'm leaving it commented out for now.
  //readonly modelActionTriggered = output<{ model: IModel | undefined; action: string }>();

  onModelAction(event: { model: IModel | undefined; action: string }): void {
    //--- emit the event to the parent component if needed
    //this.modelActionTriggered.emit(event);
    
    console.log('Model Action Triggered:', event);
    
    //--- handle the action as needed ---
    if (event.action === 'load' && event.model) {
      //--- logic to load the model into the 3D viewer ---

      if (this.context() === 'project-viewer-3d') {
        const updated = [...new Set([...this.loadedModelIds(), event.model.id])];
        this.loadedModelIds.set(updated);
      }

    }
    if (event.action === 'unload' && event.model) {
      //--- logic to unload the model from the 3D viewer ---

      if (this.context() === 'project-viewer-3d') {
        const updated = this.loadedModelIds().filter(id => id !== event.model.id);
        this.loadedModelIds.set(updated);
      }

    }
  }

  onModelSelected(model: IModel): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    if (this.context() === 'project-dashboard') {
      //--- logic to handle model selection in the project dashboard context ---
      this.router.navigate(['/projects', projectId, 'viewer-3d'], {
        queryParams: { modelId: model.id, returnUrl: '/projects/' + projectId },
        queryParamsHandling: 'replace',
      });
      //---...
    }
    if (this.context() === 'project-viewer-3d') {
      //--- logic to handle model selection in the 3D viewer context ---
      //---...
    }
  }

  onModelCountsChange(counts: { fabrication: number; other: number; total: number }): void {
    this.modelCounts.set(counts);
  }

  navigate3DViewer(): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    if (this.context() === 'project-dashboard') {
      this.router.navigate(['/projects', projectId, 'viewer-3d'], {
        queryParams: { returnUrl: '/projects/' + projectId },
        queryParamsHandling: 'replace',
      });
    }
  }

  fetchNewModels(): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    //--- fetch new models action ---
  }
}
