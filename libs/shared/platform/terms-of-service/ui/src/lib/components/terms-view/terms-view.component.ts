import { defaultPdfViewerConfig, PdfViewerConfig } from './../../models/pdf-viewer-config.model';
import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-terms-view',
  templateUrl: './terms-view.component.html',
  styleUrls: ['./terms-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TermsViewComponent implements OnInit {
  @Input() pdfUrl: string;
  @Input() pdfConfig: PdfViewerConfig;

  constructor() {}

  ngOnInit() {
    if (!this.pdfConfig) {
      this.pdfConfig = {
        ...defaultPdfViewerConfig,
      };
    }
  }
}
