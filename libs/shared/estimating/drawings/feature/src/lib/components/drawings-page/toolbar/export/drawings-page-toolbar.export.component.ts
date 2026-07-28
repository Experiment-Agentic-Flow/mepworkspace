import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { TranslocoPipe } from '@jsverse/transloco';
import { DrawingsExportService } from '../../../../services/drawings-export.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-drawings-page-toolbar-export',
  imports: [IconButtonComponent, TranslocoPipe],
  template: `
    <mep-icon-button
      (click)="exportDrawings()"
      [isDisabled]="isDisabled()"
      dataTestId="exportDrawingsMenuButton"
      dataProductId="exportDrawingsGridToolbarButton"
      [icon]="{ svgSrc: 'assets/estimation/images/export-excel.svg' }"
      [tooltip]="{ text: 'drawingsFeature.newDrawingList.exportToExcel' | transloco }"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarExportComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly drawingsExportService = inject(DrawingsExportService);

  private readonly allActiveDrawings = computed(() => {
    return this.drawingsFacade
      .allActiveDrawings()
      .filter((drawing) => Boolean(drawing.id)); //
  });

  readonly isDisabled = computed(() => this.allActiveDrawings().length < 1);

  exportDrawings() {
    const estimateName = this.estimatesApi.selectedEstimate().name;
    this.drawingsExportService.exportToExcel(this.allActiveDrawings(), estimateName);
  }
}
