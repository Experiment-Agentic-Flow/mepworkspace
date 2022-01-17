import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CardModel } from '@hcworkspace/cxui/procurement-projects/model';

@Component({
  selector: 'mep-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
})
export class CardComponent implements OnInit {
  @Input() cardModel: CardModel;

  constructor(private router: Router) {}

  ngOnInit(): void {}

  openCard() {
    this.router.navigateByUrl(`/bomlist`);
  }
}
