import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { WorkPackagesGridComponent } from './work-packages-grid/work-packages-grid.component';
import { FabuiPanelToolbarLayoutComponent, type ToolbarToolId } from '@hcworkspace/fabui/shared/common/ui';
import { WorkPackagesEditorComponent } from '../work-packages-editor/work-packages-editor.component';

@Component({
  selector: 'fabui-work-packages-list-page',
  standalone: true,
  imports: [CommonModule, TranslocoModule, FabuiPanelToolbarLayoutComponent, WorkPackagesGridComponent, WorkPackagesEditorComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-packages-list-page.component.html',
  styleUrls: ['./work-packages-list-page.component.scss'],
})
export class WorkPackagesListPageComponent {
  toolbarTools = computed((): readonly ToolbarToolId[] => ['filter', 'settings', 'add']);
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
  }

  onToolbarToolSelected(tool: { id: ToolbarToolId } | null): void {
    switch (tool?.id) {
      case 'filter':
        this.activeTool.set('filter');
        this.openPanel();
        break;
      case 'settings':
        this.activeTool.set('settings');
        this.openPanel();
        break;
      case 'add':
        this.activeTool.set('add');
        this.openPanel();
        break;
      //--- handle other tools as needed ---
      //--- ...
      default:
        this.activeTool.set(null);
        this.closePanel();
    }
  }
}
