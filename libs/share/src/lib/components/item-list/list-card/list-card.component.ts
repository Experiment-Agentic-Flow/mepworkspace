import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-item-list-card',
  templateUrl: './list-card.component.html',
  styleUrls: ['./list-card.component.scss']
})
export class ItemListCardComponent implements OnInit {
  @Input() text: string;
  @Input() icon: string;
  
  constructor() { }

  ngOnInit() {
  }

}
