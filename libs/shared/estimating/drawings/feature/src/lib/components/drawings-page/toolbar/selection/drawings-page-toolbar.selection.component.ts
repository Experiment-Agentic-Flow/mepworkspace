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
        [checked]="filteredSelectedCount() === filteredDrawingIds().length"
        [indeterminate]="filteredSelectedCount() > 0 && filteredSelectedCount() < filteredDrawingIds().length"
        (change)="toggleAllDrawingsSelection()"
      />
      <span>
        <b [class.zeroSelected]="selectedDrawingIds().size === 0">{{ selectedDrawingIds().size }}</b>
        {{ 'drawingsFeature.drawings.selected' | transloco }}
        @if (hiddenSelectedCount(); as hiddenCount) {
          ({{ hiddenCount }} {{ 'drawingsFeature.drawings.hidden' | transloco }})
        }
      </span>
    </label>
  `,
  styleUrl: './drawings-page-toolbar.selection.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarSelectionComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);

  readonly selectedDrawingIds = this.drawingsFacade.selectedDrawingIds;

  readonly filteredDrawingIds = computed(() => {
    return this.drawingsFacade
      .filteredActiveDrawings()
      .map((drawing) => drawing.id)
      .filter(Boolean /* filter out "No drawing" (id is null) */);
  });

  readonly filteredSelectedCount = computed(() => {
    return [...this.selectedDrawingIds()].filter((id) => this.filteredDrawingIds().includes(id)).length;
  });

  readonly hiddenSelectedCount = computed(() => {
    return this.selectedDrawingIds().size - this.filteredSelectedCount();
  });

  toggleAllDrawingsSelection() {
    const allFilteredSelected = this.filteredSelectedCount() === this.filteredDrawingIds().length;
    const selectedDrawingIds = allFilteredSelected
      ? new Set([...this.selectedDrawingIds()].filter((id) => !this.filteredDrawingIds().includes(id)))
      : new Set([...this.selectedDrawingIds(), ...this.filteredDrawingIds()]);
    this.drawingsFacade.setSelectedDrawingIds(selectedDrawingIds);
  }
}
