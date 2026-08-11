import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-estimate-closeout-final-pricing',
  templateUrl: './estimate-closeout-final-pricing.component.html',
  styleUrls: ['./estimate-closeout-final-pricing.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateCloseoutFinalPricingComponent implements OnInit {
  currency$ = this.estimatesApi.currency$;

  constructor(private estimatesApi: EstimatesApi) {}

  ngOnInit() {}
}
