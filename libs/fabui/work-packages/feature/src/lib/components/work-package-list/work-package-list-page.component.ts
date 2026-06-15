import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IWorkPackage } from '@hcworkspace/fabui/work-packages/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { FabuiPanelToolbarLayoutComponent, type ToolbarToolId, FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';

import { WorkPackageListControlsComponent } from './work-package-list-controls/work-package-list-controls.component';
import { WorkPackageListComponent } from './work-package-list/work-package-list.component';
import { WorkPackageEditorComponent } from './work-package-editor/work-package-editor.component';

@Component({
  selector: 'fabui-work-package-list-page',
  standalone: true,
  imports: [CommonModule, TranslocoModule, FabuiPanelToolbarLayoutComponent, WorkPackageListControlsComponent, WorkPackageListComponent, WorkPackageEditorComponent, FabuiLayoutComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-package-list-page.component.html',
  styleUrls: ['./work-package-list-page.component.scss'],
})
export class WorkPackageListPageComponent {
  toolbarTools = computed((): readonly ToolbarToolId[] => ['filter', 'settings', 'add']);
  isPanelOpen = signal<boolean>(false);
  activeTool = signal<ToolbarToolId | null>(null);
  showColumnChooser = signal<boolean>(false);
  viewMode = signal<'table' | 'group'>('table');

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

  onEditClick(_workPackage: IWorkPackage): void {
    this.activeTool.set('add');
    this.openPanel();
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
