import { Component, Input, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';

@Component({
  selector: 'mep-autocount-review-on-drawing',
  templateUrl: './autocount-review-on-drawing.component.html',
  styleUrls: ['./autocount-review-on-drawing.component.scss'],
  standalone: false,
})
export class AutocountReviewOnDrawingComponent implements OnDestroy {
  @ViewChild('headerTemplate') headerTemplate: TemplateRef<any>;
  @ViewChild('contentTemplate') contentTemplate: TemplateRef<any>;

  @Input() primarySearchId: string;
  @Input() subSearchId: string;
  @Input() drawingRotation: number;

  constructor(private autocountFacade: AutocountFacade) {}

  onClose() {
    this.autocountFacade.closeContext();
  }

  onReviewInGrid() {
    this.autocountFacade.reviewInGrid();
  }

  ngOnDestroy(): void {
    this.autocountFacade.closeContext();
  }
}
