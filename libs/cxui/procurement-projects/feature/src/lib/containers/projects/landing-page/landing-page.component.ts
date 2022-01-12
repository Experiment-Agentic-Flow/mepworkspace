import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CardModel, CardType } from '@hcworkspace/cxui/procurement-projects/model';

@Component({
  selector: 'mep-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit {
  projectId = null;
  cardModel: CardModel;

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.paramMap.subscribe((pMap) => {
      this.projectId = pMap.get('projectId');
    });

    this.cardModel = new CardModel();
    this.cardModel.type = CardType.Bom;
    this.cardModel.newsText = '1 New BOM';
    this.cardModel.totalsText = '5 BOM';
  }
}
