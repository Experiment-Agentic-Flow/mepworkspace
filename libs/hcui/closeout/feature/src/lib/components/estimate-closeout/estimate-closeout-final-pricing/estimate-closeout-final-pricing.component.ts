import { Component, OnInit } from '@angular/core';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';

@Component({
  selector: 'mep-estimate-closeout-final-pricing',
  templateUrl: './estimate-closeout-final-pricing.component.html',
  styleUrls: ['./estimate-closeout-final-pricing.component.scss'],
  standalone: false
})
export class EstimateCloseoutFinalPricingComponent implements OnInit {
  currency$ = this.stateService.currency$;

  constructor(private stateService: CloseoutStateService) {}

  ngOnInit() {}
}
