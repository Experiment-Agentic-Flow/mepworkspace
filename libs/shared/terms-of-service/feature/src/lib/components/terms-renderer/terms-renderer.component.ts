import { Component, OnInit } from '@angular/core';
import { TermsOfServiceFacade } from '@hcworkspace/shared/terms-of-service/data-access';

@Component({
  selector: 'mep-terms-renderer',
  templateUrl: './terms-renderer.component.html',
  styleUrls: ['./terms-renderer.component.scss']
})
export class TermsRendererComponent implements OnInit {
  pdfUrl$ = this.termsFacade.termsDownloadUrl$;

  constructor(private termsFacade: TermsOfServiceFacade) {}

  ngOnInit() {}
}
