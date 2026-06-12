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
import { DrawingsPageToolbarSelectionComponent } from './drawings-page-toolbar.selection.component';

@Component({
  selector: 'mep-drawings-page-toolbar',
  imports: [
    ConnectDrawingsDropdownFoldersComponent,
    ConnectDrawingsSyncMenuComponent,
    DrawingFilterTextComponent,
    DrawingsPageToolbarAddComponent,
    DrawingsPageToolbarAiComponent,
    DrawingsPageToolbarDeleteComponent,
    DrawingsPageToolbarDownloadComponent,
    DrawingsPageToolbarSelectionComponent,
    DrawingsPageToolbarSetScaleComponent,
    DrawingsPageToolbarVersionComponent,
    DrawingsSortDropdownComponent,
    TranslocoPipe,
  ],
  template: `
    @if (!noDrawings()) {
      <section>
        <mep-drawing-filter-text />

        @if (estimateHasProjectId()) {
          <mep-connect-drawings-folders-dropdown />
        }

        <mep-drawings-sort-dropdown />
      </section>

      <section>
        <mep-drawings-page-toolbar-set-scale />
        <mep-drawings-page-toolbar-download />
        <mep-drawings-page-toolbar-connect />
        <mep-drawings-page-toolbar-delete />

        <hr />
      </section>

      <section>
        <mep-drawings-page-toolbar-version />
        @if (enableAi()) {
          <mep-drawings-page-toolbar-ai />
        }

        <hr />
      </section>

      <section>
        <span data-test-id="drawings-count">
          @if (filteredDrawingsCount() !== allDrawingsCount()) {
            {{
              'drawingsFeature.drawings.displayingXOfYDrawings'
                | transloco: { x: filteredDrawingsCount(), y: allDrawingsCount() }
            }}
          } @else {
            {{ allDrawingsCount() }} {{ 'drawingsFeature.drawings.drawings' | transloco }}
          }
        </span>

        <hr />
      </section>

      <section>
        <mep-drawings-page-toolbar-selection />
      </section>
    }

    <section class="right">
      <mep-drawings-page-toolbar-add />
    </section>
  `,
  styleUrl: './drawings-page-toolbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly sharedGraphicalTakeoffFeatures = inject(SharedGraphicalTakeoffFeatures);

  readonly noDrawings = this.drawingsFacade.noDrawings;
  readonly allDrawingsCount = computed(() => {
    return this.drawingsFacade
      .allActiveDrawings()
      .filter((drawing) => drawing.id /* filter out "No drawing" (id is null) */).length;
  });
  readonly filteredDrawingsCount = computed(() => {
    return this.drawingsFacade
      .filteredActiveDrawings()
      .filter((drawing) => drawing.id /* filter out "No drawing" (id is null) */).length;
  });

  readonly estimateHasProjectId = computed(() => {
    const estimate = this.estimatesApi.selectedEstimate();
    return estimate?.projectId && estimate.projectId !== NO_PROJECT ? true : false;
  });

  readonly enableAi = computed(() => {
    return (
      this.sharedGraphicalTakeoffFeatures.aiTakeoffReceptacles() ||
      this.sharedGraphicalTakeoffFeatures.aiTakeoffSchedules()
    );
  });
}
