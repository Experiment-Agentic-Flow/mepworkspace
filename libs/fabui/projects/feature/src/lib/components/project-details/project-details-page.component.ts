import { Component, signal, computed, inject } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { ProjectDetailsComponent } from './project-details/project-details.component';
import { DxSplitterModule } from 'devextreme-angular';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { FabuiToolbarComponent, type ToolbarToolId } from '@hcworkspace/fabui/shared/common/ui';

@Component({
  selector: 'fabui-project-details-page',
  standalone: true,
  imports: [ProjectDetailsComponent, DxSplitterModule, FabuiLayoutComponent, FabuiToolbarComponent],
  templateUrl: './project-details-page.component.html',
  styleUrls: ['./project-details-page.component.scss'],
})
export class ProjectDetailsPageComponent {
  toolbarTools = computed((): readonly ToolbarToolId[] => ['info', 'filter', 'settings', 'zoom-in', 'zoom-out', 'pan', 'select', 'delete', 'refresh', 'close']);
  isPanelOpen = signal<boolean>(false);
  activeTool = signal<ToolbarToolId | null>(null);

  private breakpointObserver = inject(BreakpointObserver);

  public panelOrientation = toSignal(
    this.breakpointObserver
      .observe([Breakpoints.Handset, '(max-width: 768px)'])
      .pipe(map((result) => (result.matches ? 'vertical' : 'horizontal'))),
    { initialValue: 'horizontal' }
  );
  public toolbarOrientation = toSignal(
    this.breakpointObserver
      .observe([Breakpoints.Handset, '(max-width: 768px)'])
      .pipe(map((result) => (result.matches ? 'horizontal' : 'vertical'))),
    { initialValue: 'horizontal' }
  );

  togglePanel(): void {
    this.isPanelOpen.set(!this.isPanelOpen());
  }

  openPanel(): void {
    this.isPanelOpen.set(true);
  }

  closePanel(): void {
    this.isPanelOpen.set(false);
  }

  onToolbarToolSelected(tool: { id: ToolbarToolId }): void {
    if (tool.id === 'info') {
      this.togglePanel();
      this.activeTool.set(this.isPanelOpen() ? 'info' : null);
    }
    // Handle other tools as needed...
  }
}
