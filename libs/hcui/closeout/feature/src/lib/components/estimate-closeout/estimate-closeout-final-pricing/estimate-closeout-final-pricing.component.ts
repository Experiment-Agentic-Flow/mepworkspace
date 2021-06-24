import { Component, OnInit } from '@angular/core';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';

@Component({
  selector: 'mep-estimate-closeout-final-pricing',
  templateUrl: './estimate-closeout-final-pricing.component.html',
  styleUrls: ['./estimate-closeout-final-pricing.component.scss'],
})
export class EstimateCloseoutFinalPricingComponent implements OnInit {
  constructor(private stateService: CloseoutStateService) {}

  currency$ = this.stateService.currency$;

  ngOnInit() {}
}
