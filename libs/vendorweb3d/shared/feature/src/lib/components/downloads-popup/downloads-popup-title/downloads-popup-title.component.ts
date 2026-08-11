import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-downloads-popup-title',
  templateUrl: './downloads-popup-title.component.html',
  styleUrl: './downloads-popup-title.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DownloadsPopupTitleComponent {
  @Output() closePopup = new EventEmitter<void>();

  constructor() {}

  close(): void {
    this.closePopup.emit();
  }
}
