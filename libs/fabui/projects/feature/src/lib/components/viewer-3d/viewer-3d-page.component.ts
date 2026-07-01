import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { FabuiPanelToolbarLayoutComponent, type ToolbarToolId } from '@hcworkspace/fabui/shared/common/ui';
import { ProjectModelsComponent } from '../project-models/project-models.component';

//--- TODO: move 3d viewer component into a shared library,
//--- we're not supposed to import from other feature libs - circular dependency,
//--- organize the 3d viewer into a shared library, and then import it here
//--- keep it like this for now until refactoring is done
import { Viewer3DComponent } from '@hcworkspace/fabui/viewer3D/feature';

//--- TODO: add bill of materials component to projects feature: components/project-bom
//--- path for detached bom: /projects/:projectId/bom/detached
//--- TODO: add assemblies component to projects feature: components/project-assemblies

@Component({
  selector: 'fabui-viewer-3d-page',
  standalone: true,
  imports: [CommonModule, TranslocoModule, FabuiPanelToolbarLayoutComponent, Viewer3DComponent, ProjectModelsComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './viewer-3d-page.component.html',
  styleUrls: ['./viewer-3d-page.component.scss'],
})
export class Viewer3DPageComponent {

  private readonly route = inject(ActivatedRoute);
  readonly projectId = toSignal(this.route.params.pipe(map(p => p['projectId'] ?? null)), { initialValue: null });

  toolbarTools = computed((): readonly ToolbarToolId[] =>
    //--- add all necessary tools here
    ['project-models', 'assemblies', 'work-packages', 'filter', 'bill-of-materials']
  );
  isPanelOpen = signal<boolean>(false);
  activeTool = signal<ToolbarToolId | null>(null);

  constructor() {}

  togglePanel(): void {
    this.isPanelOpen.set(!this.isPanelOpen());
  }

  openPanel(): void {
    this.isPanelOpen.set(true);
  }

  closePanel(): void {
    this.isPanelOpen.set(false);
    this.activeTool.set(null);
  }

  //--- handle tools behavior here (ex: open/close panel, tc interactions, etc.)
  onToolbarToolSelected(tool: { id: ToolbarToolId } | null): void {
    switch (tool?.id) {
      case 'project-models':
        this.activeTool.set('project-models');
        this.openPanel();
        break;
      case 'assemblies':
        this.activeTool.set('assemblies');
        this.openPanel();
        break;
      case 'work-packages':
        this.activeTool.set('work-packages');
        this.openPanel();
        break;
      case 'filter':
        this.activeTool.set('filter');
        this.openPanel();
        break;
      case 'bill-of-materials':
        this.activeTool.set('bill-of-materials');
        this.openPanel();
        break;
      default:
        this.activeTool.set(null);
        this.closePanel();
    }
  }

}
