import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Component({
  selector: 'mep-drawing-filter-text',
  imports: [],
  template: `
    <input
      data-test-id="drawing-filter-text-input"
      type="text"
      [value]="filterText()"
      (input)="setFilterText($event.target.value)"
    />
  `,
  styleUrl: './drawing-filter-text.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingFilterTextComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);

  readonly filterText = this.drawingsFacade.drawingsListFilterText;

  setFilterText(text: string) {
    this.drawingsFacade.setDrawingsListFilterText(text);
  }
}
