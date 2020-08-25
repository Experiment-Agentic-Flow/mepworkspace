import { Component, OnInit, Input } from '@angular/core';
import { PDFSource } from 'ng2-pdf-viewer';

@Component({
  selector: 'mep-terms-view',
  templateUrl: './terms-view.component.html',
  styleUrls: ['./terms-view.component.scss']
})
export class TermsViewComponent implements OnInit {
  @Input() pdfUrl: string;

  pdfSrc: PDFSource;

  constructor() {}

  ngOnInit() {
    this.pdfSrc = {
      url: this.pdfUrl
    };
  }
}
