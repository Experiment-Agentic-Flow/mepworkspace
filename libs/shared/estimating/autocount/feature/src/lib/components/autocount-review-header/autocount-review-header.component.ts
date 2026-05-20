import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-autocount-review-header',
  templateUrl: './autocount-review-header.component.html',
  styleUrls: ['./autocount-review-header.component.scss'],
  standalone: false,
})
export class AutocountReviewHeaderComponent {
  @Input() showMissedSymbolsToggle = true;
  @Input() showCloseButton = false;
  @Input() title = "";

  @Output() close = new EventEmitter<void>();
  @Output() reviewOnDrawing = new EventEmitter<void>();
  @Output() reviewInGrid = new EventEmitter<void>();
}
