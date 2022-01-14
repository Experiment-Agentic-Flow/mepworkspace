import { Component, Input, OnInit } from '@angular/core';
import { CardModel } from '@hcworkspace/cxui/procurement-projects/model';

@Component({
  selector: 'mep-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
})
export class CardComponent implements OnInit {
  @Input() cardModel: CardModel;

  constructor() {}

  ngOnInit(): void {}
}
