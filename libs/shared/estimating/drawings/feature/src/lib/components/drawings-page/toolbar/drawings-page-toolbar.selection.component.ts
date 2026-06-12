import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoPipe } from '@jsverse/transloco';
import { ConnectDrawingsDropdownFoldersComponent } from '../../connect-drawings-folder-dropdown/connect-drawings-folders-dropdown.component';
import { ConnectDrawingsSyncMenuComponent } from '../../connect-drawings-sync-menu/connect-drawings-sync-menu.component';
import { DrawingFilterTextComponent } from '../../drawing-filter-text/drawing-filter-text.component';
import { DrawingsPageToolbarAddComponent } from './drawings-page-toolbar.add.component';
import { DrawingsPageToolbarAiComponent } from './drawings-page-toolbar.ai.component';
import { DrawingsPageToolbarDeleteComponent } from './drawings-page-toolbar.delete.component';
import { DrawingsPageToolbarDownloadComponent } from './drawings-page-toolbar.download.component';
import { DrawingsPageToolbarSetScaleComponent } from './drawings-page-toolbar.set-scale.component';
import { DrawingsPageToolbarVersionComponent } from './drawings-page-toolbar.version.component';
import { DrawingsSortDropdownComponent } from './drawings-sort-dropdown.component';

@Component({
  selector: 'mep-drawings-page-toolbar-selection',
  imports: [TranslocoPipe],
  template: `
    <label>
      <input
        type="checkbox"
        [checked]="selectedDrawingIds().size === allDrawingIds().length"
        [indeterminate]="selectedDrawingIds().size > 0 && selectedDrawingIds().size < allDrawingIds().length"
        (change)="toggleAllDrawingsSelection()"
      />
      {{ selectedDrawingIds().size }} {{ 'drawingsFeature.drawings.selected' | transloco }}
    </label>
  `,
  styleUrl: './drawings-page-toolbar.selection.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarSelectionComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);

  readonly allDrawingIds = computed(() => {
    return this.drawingsFacade
      .allActiveDrawings()
      .filter((drawing) => drawing.id /* filter out "No drawing" (id is null) */)
      .map((drawing) => drawing.id);
  });
  readonly selectedDrawingIds = this.drawingsFacade.selectedDrawingIds;

  toggleAllDrawingsSelection() {
    const allSelected = this.selectedDrawingIds().size === this.allDrawingIds().length;
    const selectedDrawingIds = new Set(allSelected ? [] : this.allDrawingIds());
    this.drawingsFacade.setSelectedDrawingIds(selectedDrawingIds);
  }
}
