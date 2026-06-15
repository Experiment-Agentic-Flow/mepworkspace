import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { ExportDrawingsComponent } from '../../../export-drawings/export-drawings.component';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'mep-drawings-page-toolbar-download',
  imports: [IconButtonComponent, ExportDrawingsComponent, TranslocoPipe],
  template: `
    <mep-icon-button
      (click)="downloadSelectedDrawings()"
      [isDisabled]="isDisabled()"
      dataTestId="downloadDrawingsMenuButton"
      dataProductId="downloadDrawingsGridToolbarButton"
      [icon]="{ svgSrc: 'assets/estimation/images/download-drawing.svg' }"
      [tooltip]="{ text: 'drawingsFeature.newDrawingList.download' | transloco }"
    />

    @if (drawingsToDownload(); as _drawingsToDownload) {
      <mep-export-drawings [drawings]="_drawingsToDownload" (done)="drawingsToDownload.set(undefined)" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarDownloadComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);

  private readonly selectedDigitalDrawings = computed(() => {
    const selectedIds = this.drawingsFacade.selectedDrawingIds();
    return this.drawingsFacade.allActiveDrawings().filter((x) => selectedIds.has(x.id) && (x.imagePath || x.pngPath));
  });

  readonly isDisabled = computed(() => this.selectedDigitalDrawings().length < 1);

  readonly drawingsToDownload = signal<Drawing[] | undefined>(undefined);

  downloadSelectedDrawings() {
    this.drawingsToDownload.set(this.selectedDigitalDrawings());
  }
}
