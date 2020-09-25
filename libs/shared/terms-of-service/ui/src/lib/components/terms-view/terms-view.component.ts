import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-terms-view',
  templateUrl: './terms-view.component.html',
  styleUrls: ['./terms-view.component.scss']
})
export class TermsViewComponent implements OnInit {
  @Input() pdfUrl: string;

  constructor() {}

  ngOnInit() {
  }
}
