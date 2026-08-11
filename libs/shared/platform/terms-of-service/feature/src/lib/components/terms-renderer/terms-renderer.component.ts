import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { defaultPdfViewerConfig, PdfViewerConfig } from '@hcworkspace/shared/platform/terms-of-service/ui';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-terms-renderer',
  templateUrl: './terms-renderer.component.html',
  styleUrls: ['./terms-renderer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TermsRendererComponent implements OnInit {
  pdfUrl$: Observable<string>;
  pdfViewerConfiguration: PdfViewerConfig = {
    ...defaultPdfViewerConfig,
    showDownloadButton: true,
    height: '90vh',
  };

  constructor(private termsFacade: TermsOfServiceFacade) {
    this.pdfUrl$ = this.termsFacade.termsDownloadUrl$;
  }

  ngOnInit() {}
}
