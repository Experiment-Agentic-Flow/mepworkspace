import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-menu-items',
  templateUrl: './menu-items.component.html',
  styleUrls: ['./menu-items.component.scss'],
})
export class MenuItemsComponent implements OnInit {
  disableMenuItem: boolean = true;
  constructor() {}

  ngOnInit(): void {}
  onItemClick(event: any) {
    ////Click Menu event goes here
  }
}
