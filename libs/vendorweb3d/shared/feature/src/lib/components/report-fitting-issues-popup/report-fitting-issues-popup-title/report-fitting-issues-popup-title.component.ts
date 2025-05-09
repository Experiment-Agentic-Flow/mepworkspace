import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-report-fitting-issues-popup-title',
  templateUrl: './report-fitting-issues-popup-title.component.html',
  styleUrl: './report-fitting-issues-popup-title.component.scss',
  standalone: false,
})
export class ReportFittingIssuesPopupTitleComponent {
  @Output() closePopup = new EventEmitter<void>();

  close(): void {
    this.closePopup.emit();
  }
}
