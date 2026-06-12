import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DrawingStatusSelectComponent } from '../../drawing-status-select/drawing-status-select.component';
import { DrawingsPageCardFooterComponent } from './footer/drawings-page-card.footer.component';
import { DrawingsPageCardScaleComponent } from './scale/drawings-page-card.scale.component';
import { DrawingsPageCardThumbnailComponent } from './thumbnail/drawings-page-card.thumbnail.component';
import { DrawingsPageCardTitleComponent } from './title/drawings-page-card.title.component';
import { DrawingsPageCardVersionsComponent } from './versions/drawings-page-card.versions.component';

@Component({
  selector: 'mep-drawings-page-card',
  imports: [
    AngularSvgIconModule,
    DrawingsPageCardFooterComponent,
    DrawingsPageCardScaleComponent,
    DrawingsPageCardThumbnailComponent,
    DrawingsPageCardTitleComponent,
    DrawingsPageCardVersionsComponent,
    DrawingStatusSelectComponent,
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
          <mep-drawings-page-card-scale [drawingId]="drawingId()" />
        }
        <mep-drawing-status-select [drawingId]="drawingId()" variant="regular" />
      </section>

      <mep-drawings-page-card-versions [activeVersionId]="drawingId()" />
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
