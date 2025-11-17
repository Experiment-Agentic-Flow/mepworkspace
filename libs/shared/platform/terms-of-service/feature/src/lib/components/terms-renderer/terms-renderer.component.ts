import { Component, OnInit } from '@angular/core';
import { TermsOfServiceApi } from '@hcworkspace/shared/platform/terms-of-service/api';
import { defaultPdfViewerConfig, PdfViewerConfig } from '@hcworkspace/shared/platform/terms-of-service/ui';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-terms-renderer',
  templateUrl: './terms-renderer.component.html',
  styleUrls: ['./terms-renderer.component.scss'],
  standalone: false,
})
export class TermsRendererComponent implements OnInit {
  pdfUrl$: Observable<string>;
  pdfViewerConfiguration: PdfViewerConfig = {
    ...defaultPdfViewerConfig,
    showDownloadButton: true,
    height: '90vh',
  };

  constructor(private termsOfServiceApi: TermsOfServiceApi) {
    this.pdfUrl$ = this.termsOfServiceApi.termsDownloadUrl$;
  }

  ngOnInit() {}
}
