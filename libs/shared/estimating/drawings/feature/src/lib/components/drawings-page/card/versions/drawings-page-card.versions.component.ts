import { ChangeDetectionStrategy, Component, Signal, computed, inject, input, signal } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxContextMenuModule } from 'devextreme-angular';
import { FeatureFlags } from '../../../../../../../drawings-flags';
import { ExportDrawingsComponent } from '../../../export-drawings/export-drawings.component';
import { RestoreDrawingComponent } from '../../../restore-drawing/restore-drawing.component';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';

@Component({
  selector: 'mep-drawings-page-card-versions',
  imports: [
    DxContextMenuModule,
    ExportDrawingsComponent,
    IconButtonComponent,
    RestoreDrawingComponent,
    TranslocoDirective,
  ],
  templateUrl: './drawings-page-card.versions.component.html',
  styleUrls: ['./drawings-page-card.versions.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageCardVersionsComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  readonly activeVersionId = input.required<string>();
  readonly currentDrawing = computed(() => {
    return this.drawingsFacade.currentActiveAndInactiveDrawings().find((d) => d.id === this.activeVersionId());
  });

  readonly previousDrawings = computed(() => {
    return this.drawingsFacade
      .currentActiveAndInactiveDrawings()
      .filter((d) => d.activeVersionId === this.activeVersionId())
      .sort((a, b) => b.versionNumber - a.versionNumber);
  });

  readonly versionOptions = computed(() => {
    return this.currentDrawing().versionNumber ? [this.currentDrawing(), ...this.previousDrawings()] : [];
  });

  readonly drawingToDownload = signal<Drawing>(undefined);
  readonly drawingToRestore = signal<Drawing>(undefined);
  readonly restoreDrawingVersionEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_LC_2DCanvas_RestoreVersion
  );

  onRestoreDrawingComplete() {
    this.drawingToRestore.set(undefined);
    this.drawingsFacade.refreshDrawings(this.estimatesApi.selectedEstimateId());
  }

  onCancelRestoreDrawing() {
    this.drawingToRestore.set(undefined);
  }
}
