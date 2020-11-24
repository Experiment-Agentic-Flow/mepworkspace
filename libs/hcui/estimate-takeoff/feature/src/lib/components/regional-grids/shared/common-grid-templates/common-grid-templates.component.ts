import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-common-grid-templates',
  templateUrl: './common-grid-templates.component.html',
  styleUrls: ['./common-grid-templates.component.scss']
})
export class CommonGridTemplatesComponent implements OnInit {
  @Input() currencySymbol;

  constructor() {}

  ngOnInit() {}
}
