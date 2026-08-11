import { Component, EventEmitter, Input, OnDestroy, Output, ChangeDetectionStrategy } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';

@Component({
  selector: 'mep-autocount-review-on-drawing',
  templateUrl: './autocount-review-on-drawing.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AutocountReviewOnDrawingComponent implements OnDestroy {
  @Input() primarySearchId: string;
  @Input() subSearchId: string;
  @Input() drawingRotation: number;

  @Output() reviewInGridClicked = new EventEmitter<{ searchId: string; subSearchId?: string }>();

  constructor(private autocountFacade: AutocountFacade) {}

  onClose() {
    this.autocountFacade.closeContext();
  }

  onReviewInGrid() {
    this.reviewInGridClicked.emit({ searchId: this.primarySearchId, subSearchId: this.subSearchId });
    this.autocountFacade.reviewInGrid();
  }

  ngOnDestroy(): void {
    const type = this.autocountFacade.activeContext()?.type;
    if (type === AutocountContextType.ReviewingOnDrawing || type === AutocountContextType.AddingMissedSymbols) {
      this.autocountFacade.closeContext();
    }
  }
}
