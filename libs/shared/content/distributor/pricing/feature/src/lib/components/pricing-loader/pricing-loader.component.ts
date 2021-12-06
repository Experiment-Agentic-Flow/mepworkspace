import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-pricing-loader',
  templateUrl: './pricing-loader.component.html',
  styleUrls: ['./pricing-loader.component.scss']
})
export class PricingLoaderComponent implements OnInit {
  @Input() isError = false;
  @Input('loaderHeading') loaderHeading = '';
  @Input('loaderMessage') loaderMessage = '';
  constructor() { }

  ngOnInit(): void {
  }

}
