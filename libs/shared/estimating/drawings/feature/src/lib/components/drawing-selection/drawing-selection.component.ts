import {
  Component,
  Input,
  EventEmitter,
  Output,
  input,
  computed,
  inject,
  WritableSignal,
  signal,
  ViewChild,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-drawing-selection',
  templateUrl: './drawing-selection.component.html',
  styleUrls: ['./drawing-selection.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DrawingSelectionComponent {
  readonly selectedDrawingId = input<string>('');
  @Input() isDisabled;
  @Output() drawingSelectionChanged = new EventEmitter<Drawing>();
  @ViewChild('txtSearch') txtSearch!: ElementRef;

  private drawingsFacade = inject(DrawingsFacade);
  private translocoService = inject(TranslocoService);
  readonly MULTIPLE_VALUES = 'Multiple Values';

  drawingSearchText: WritableSignal<string> = signal('');

  readonly selectedDrawing = computed<Drawing>(() => {
    const selectedId = this.selectedDrawingId();
    if (selectedId === this.MULTIPLE_VALUES) {
      return {
        id: selectedId,
        name: this.translocoService.translate('drawingsFeature.graphicalTakeoff.multipleValues'),
      } as Drawing;
    }
    return this.drawingsFacade.allActiveDrawings().find((x) => x.id === selectedId);
  });
  readonly filteredSortedDrawings = computed<Drawing[]>(() => {
    const allDrawings = this.drawingsFacade.allActiveDrawings();
    const searchText = this.drawingSearchText()?.toLowerCase() || '';
    const filteredDrawings = allDrawings.filter((drawing) => {
      // Search in individual properties
      if (
        drawing.name.toLowerCase().includes(searchText) ||
        (drawing.numberText && drawing.numberText.toLowerCase().includes(searchText))
      ) {
        return true;
      }

      // Searching with the pattern "{numberText} - {name}"
      if (searchText.includes('-')) {
        const parts = searchText.split('-').map((part) => part.trim());

        if (parts.length >= 2 && drawing.numberText) {
          const numberPart = parts[0];
          const namePart = parts.slice(1).join('-');

          if (drawing.numberText.toLowerCase().includes(numberPart) && drawing.name.toLowerCase().includes(namePart)) {
            return true;
          }
        }
      }

      return false;
    });

    return filteredDrawings;
  });

  onOpenDrawingSelect() {
    setTimeout(() => {
      if (this.txtSearch) {
        this.txtSearch.nativeElement.focus();
      }
    }, 100);
  }

  onSelectedDrawingChanged(newSelection) {
    this.drawingSelectionChanged.emit(newSelection);
  }

  handleDrawingSearch(searchText) {
    this.drawingSearchText.set(searchText);
  }

  clearDrawingSearch() {
    this.drawingSearchText.set('');
  }

  onCloseDrawingSelect() {
    this.drawingSearchText.set('');
  }
}
