import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoPipe } from '@jsverse/transloco';
import { ConnectDrawingsDropdownFoldersComponent } from '../../connect-drawings-folder-dropdown/connect-drawings-folders-dropdown.component';
import { DrawingsPageToolbarConnectComponent } from './connect/drawings-page-toolbar.connect.component';
import { DrawingFilterTextComponent } from '../../drawing-filter-text/drawing-filter-text.component';
import { DrawingsPageToolbarAddComponent } from './add/drawings-page-toolbar.add.component';
import { DrawingsPageToolbarAiComponent } from './ai/drawings-page-toolbar.ai.component';
import { DrawingsPageToolbarDeleteComponent } from './delete/drawings-page-toolbar.delete.component';
import { DrawingsPageToolbarDownloadComponent } from './download/drawings-page-toolbar.download.component';
import { DrawingsPageToolbarExportComponent } from './export/drawings-page-toolbar.export.component';
import { DrawingsPageToolbarSelectionComponent } from './selection/drawings-page-toolbar.selection.component';
import { DrawingsPageToolbarSetScaleComponent } from './set-scale/drawings-page-toolbar.set-scale.component';
import { DrawingsPageToolbarSortComponent } from './sort/drawings-page-toolbar.sort.component';
import { DrawingsPageToolbarVersionComponent } from './version/drawings-page-toolbar.version.component';

@Component({
  selector: 'mep-drawings-page-toolbar',
  imports: [
    ConnectDrawingsDropdownFoldersComponent,
    DrawingsPageToolbarConnectComponent,
    DrawingFilterTextComponent,
    DrawingsPageToolbarAddComponent,
    DrawingsPageToolbarAiComponent,
    DrawingsPageToolbarDeleteComponent,
    DrawingsPageToolbarDownloadComponent,
    DrawingsPageToolbarExportComponent,
    DrawingsPageToolbarSelectionComponent,
    DrawingsPageToolbarSetScaleComponent,
    DrawingsPageToolbarVersionComponent,
    DrawingsPageToolbarSortComponent,
    TranslocoPipe,
  ],
  template: `
    @if (!noDrawings()) {
      <section>
        <mep-drawing-filter-text />

        @if (estimateHasProjectId()) {
          <mep-connect-drawings-folders-dropdown />
        }

        <mep-drawings-page-toolbar-sort />
      </section>

      <section>
        <mep-drawings-page-toolbar-set-scale />
        <mep-drawings-page-toolbar-download />
        <mep-drawings-page-toolbar-export />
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
