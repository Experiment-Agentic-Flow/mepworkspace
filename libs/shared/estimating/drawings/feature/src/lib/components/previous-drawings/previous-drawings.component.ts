import { Component, computed, inject, input, signal, Signal, output } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../drawings-flags';

@Component({
  selector: 'mep-previous-drawings',
  templateUrl: './previous-drawings.component.html',
  styleUrls: ['./previous-drawings.component.scss'],
  standalone: false,
})
export class PreviousDrawingsComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);

  readonly previousDrawingRestored = output<void>();

  readonly activeVersionId = input.required<string>();
  readonly currentDrawing = computed(() => {
    return this.drawingsFacade
      .currentActiveAndInactiveDrawings()
      .find((d) => d.id === this.activeVersionId());
  });

  readonly previousDrawings = computed(() => {
    return this.drawingsFacade
      .currentActiveAndInactiveDrawings()
      .filter((d) => d.activeVersionId === this.activeVersionId())
      .sort((a, b) => b.versionNumber - a.versionNumber);
  });

  readonly drawingToDownload = signal<Drawing>(undefined);
  readonly drawingToRestore = signal<Drawing>(undefined);
  readonly restoreDrawingVersionEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_LC_2DCanvas_RestoreVersion);

  constructor(private featureFlagsApi: FeatureFlagsApi ) {}

  setDrawingNumberText(drawing: Drawing, newDrawingNumberText: string) {
    this.drawingsFacade.editDrawingNameAndNumber(
      drawing.id,
      drawing.name,
      drawing.name,
      newDrawingNumberText,
      drawing.numberText
    );
  }

  setDrawingName(drawing: Drawing, newDrawingName: string) {
    this.drawingsFacade.editDrawingNameAndNumber(
      drawing.id,
      newDrawingName,
      drawing.name,
      drawing.numberText,
      drawing.numberText
    );
  }

  setDrawingVersionText(drawing: Drawing, newVersionText: string) {
    this.drawingsFacade.editDrawingVersionText(drawing.id, newVersionText, drawing.versionText);
  }

  restoreDrawing(drawing: Drawing) {
    this.drawingToRestore.set(drawing);
  }

  onRestoreDrawingComplete() {
    this.drawingToRestore.set(undefined);
    this.previousDrawingRestored.emit();
  }

  onCancelRestoreDrawing(){
    this.drawingToRestore.set(undefined);
  }
}
