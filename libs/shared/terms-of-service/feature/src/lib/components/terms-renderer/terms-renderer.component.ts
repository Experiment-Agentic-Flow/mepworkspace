import { Component, OnInit } from '@angular/core';
import { TermsOfServiceFacade } from '@hcworkspace/shared/terms-of-service/data-access';
import { defaultPdfViewerConfig, PdfViewerConfig } from '@hcworkspace/shared/terms-of-service/ui';

@Component({
  selector: 'mep-terms-renderer',
  templateUrl: './terms-renderer.component.html',
  styleUrls: ['./terms-renderer.component.scss']
})
export class TermsRendererComponent implements OnInit {
  pdfUrl$ = this.termsFacade.termsDownloadUrl$;
  pdfViewerConfiguration: PdfViewerConfig = {
    ...defaultPdfViewerConfig,
    showDownloadButton: true,
    showPrintButton: true,
    height: '90vh'
  };

  constructor(private termsFacade: TermsOfServiceFacade) {}

  ngOnInit() {}
}
