import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@Component({
  selector: 'mep-pdf-preview-popup',
  templateUrl: './pdf-preview-popup.component.html',
  styleUrls: ['./pdf-preview-popup.component.scss'],
  standalone: true,
  imports: [
    DxPopupModule,
    CommonModule,
    NgxExtendedPdfViewerModule,
    DxButtonModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
})
export class PdfPreviewPopupComponent implements OnChanges {
  @Input() visible: boolean;
  @Input() pdfBytes!: ArrayBuffer;
  @Input() previewFileName: string;
  @Output() closePopup = new EventEmitter<void>();
  pdfSrc?: string;
  loading = true;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.pdfBytes.currentValue) {
      const blob = new Blob([this.pdfBytes], { type: 'application/pdf' });
      this.pdfSrc = URL.createObjectURL(blob);
      this.loading = false;
    }
  }

  close(): void {
    if (this.pdfSrc) {
      URL.revokeObjectURL(this.pdfSrc);
    }
    this.closePopup.emit();
  }
}
