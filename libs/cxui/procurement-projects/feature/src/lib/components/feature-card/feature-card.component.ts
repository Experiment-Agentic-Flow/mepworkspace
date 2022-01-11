import { Component, Input, OnInit } from '@angular/core';
import { CxuiProcurementFeatureCards, FeatureCardsType } from '@hcworkspace/cxui/procurement-projects/model';

@Component({
  selector: 'mep-feature-card',
  templateUrl: './feature-card.component.html',
  styleUrls: ['./feature-card.component.scss'],
})
export class FeatureCardComponent implements OnInit {
  @Input() featureCardModel: CxuiProcurementFeatureCards;

  constructor() {}

  ngOnInit(): void {}
}
