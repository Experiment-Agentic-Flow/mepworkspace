import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-report-download-options-popup',
  templateUrl: './report-download-options-popup.component.html',
  styleUrls: ['./report-download-options-popup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReportDownloadOptionsPopupComponent {
  @Input() visible: boolean;
  @Input() downloadResultId: number;
  @Output() closePopup = new EventEmitter<void>();

  get popupPosition() {
    return {
      my: 'right top',
      at: 'right bottom',
      of: `#download-file-icon-${this.downloadResultId}`,
      offset: '50 -20',
    };
  }

  toggle() {
    this.visible = !this.visible;
  }

  onHidden() {
    this.closePopup.emit();
  }

  // download() {
  //   console.log('Downloading...');
  // }
}
