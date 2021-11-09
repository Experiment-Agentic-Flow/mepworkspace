import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-distributor-pricing',
  templateUrl: './distributor-pricing.component.html',
  styleUrls: ['./distributor-pricing.component.scss'],
})
export class DistributorPricingComponent implements OnInit {
  constructor(private router: Router) {}

  ngOnInit(): void {
  }
}
