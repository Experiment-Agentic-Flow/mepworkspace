import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CardModel } from '@hcworkspace/shared-projects-desktop-ui/projects/model';

@Component({
  selector: 'mep-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
})
export class CardComponent implements OnInit {
  @Input() cardModel: CardModel;
  @Input() route: string;

  constructor(private router: Router) {}

  ngOnInit(): void {}

  openCard() {
    if(this.route){
      this.router.navigateByUrl(this.route);
    }
  }
}
