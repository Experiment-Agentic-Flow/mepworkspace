import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CxuiProcurementFeatureCards, FeatureCardsType } from '@hcworkspace/cxui/procurement-projects/model';

@Component({
  selector: 'mep-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit {
  projectId = null;
  featureCardModel: CxuiProcurementFeatureCards;

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.paramMap.subscribe((pMap) => {
      this.projectId = pMap.get('projectId');
    });

    this.featureCardModel = new CxuiProcurementFeatureCards();
    this.featureCardModel.type = FeatureCardsType.Bom;
    this.featureCardModel.newsText = '1 New BOM';
    this.featureCardModel.totalsText = '5 BOM';
  }
}
