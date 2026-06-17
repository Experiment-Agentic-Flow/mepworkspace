import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'mep-drawings-page-toolbar-selection',
  imports: [TranslocoPipe],
  template: `
    <label>
      <input
        type="checkbox"
        data-test-id="select-all-drawings-checkbox"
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
