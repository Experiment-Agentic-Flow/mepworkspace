import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { TranslocoPipe } from '@jsverse/transloco';
import { DrawingsExportService } from '../../../../services/drawings-export.service';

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
  private readonly projectsFacade = inject(ProjectsFacade);
  private readonly drawingsExportService = inject(DrawingsExportService);

  private readonly selectedProject = toSignal(this.projectsFacade.selectedProject$);

  private readonly allActiveDrawings = computed(() => {
    return this.drawingsFacade
      .allActiveDrawings()
      .filter((drawing) => Boolean(drawing.id));
  });

  readonly isDisabled = computed(() => this.allActiveDrawings().length < 1);

  exportDrawings() {
    const jobName = this.selectedProject()?.name;
    this.drawingsExportService.exportToExcel(this.allActiveDrawings(), jobName);
  }
}
