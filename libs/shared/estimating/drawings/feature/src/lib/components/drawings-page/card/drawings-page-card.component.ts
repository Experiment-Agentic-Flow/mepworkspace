import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { ScaleSelectComponent } from '../../drawing-grid/templates/scale-select/scale-select.component';
import { DrawingStatusSelectComponent } from '../../drawing-status-select/drawing-status-select.component';
import { PreviousDrawingsComponent } from '../../previous-drawings/previous-drawings.component';
import { DrawingsPageCardFooterComponent } from './drawings-page-card.footer.component';
import { DrawingsPageCardThumbnailComponent } from './drawings-page-card.thumbnail.component';
import { DrawingsPageCardTitleComponent } from './drawings-page-card.title.component';

@Component({
  selector: 'mep-drawings-page-card',
  imports: [
    AngularSvgIconModule,
    DrawingsPageCardFooterComponent,
    DrawingsPageCardThumbnailComponent,
    DrawingsPageCardTitleComponent,
    DrawingStatusSelectComponent,
    PreviousDrawingsComponent,
    ScaleSelectComponent,
    SharedUserInterfaceMepSpinnerModule,
  ],
  host: {
    '[class.selected]': 'selectedDrawingIds().has(drawingId())',
  },
  template: `
    <aside>
      <input type="checkbox" [checked]="selectedDrawingIds().has(drawingId())" (change)="toggleDrawingSelection()" />

      <mep-drawings-page-card-thumbnail [drawingId]="drawingId()" />
    </aside>

    <main>
      <section>
        <mep-drawings-page-card-title [drawingId]="drawingId()" />
        @if (isDigitalDrawing()) {
          <mep-drawing-grid-scale-select [drawingId]="drawingId()" />
        }
        <mep-drawing-status-select [drawingId]="drawingId()" variant="regular" />
      </section>

      <mep-previous-drawings [activeVersionId]="drawingId()" />
    </main>

    <mep-drawings-page-card-footer [drawingId]="drawingId()" />
  `,
  styleUrl: './drawings-page-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageCardComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);

  readonly drawingId = input.required<string>();

  readonly selectedDrawingIds = this.drawingsFacade.selectedDrawingIds;
  private readonly drawing = computed(() =>
    this.drawingsFacade.allActiveDrawings().find((d) => d.id === this.drawingId())
  );

  readonly isDigitalDrawing = computed(() => this.drawing().pngPath || this.drawing().imagePath);

  toggleDrawingSelection() {
    const drawingId = this.drawingId();
    const selectedDrawingIds = new Set(this.selectedDrawingIds());
    selectedDrawingIds.delete(drawingId) || selectedDrawingIds.add(drawingId);
    this.drawingsFacade.setSelectedDrawingIds(selectedDrawingIds);
  }
}
