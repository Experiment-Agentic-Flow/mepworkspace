import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-view-options',
  templateUrl: './view-options.component.html',
  styleUrls: ['./view-options.component.scss'],
})
export class ViewOptionsComponent implements OnInit {
  disableMenuItem: boolean = true;
  menuItemsShown = false;
  constructor() {}

  ngOnInit(): void {}
  onItemClick(event: any) {
    ////Click Menu event goes here
  }
  onSubmenuShown() {
    this.menuItemsShown = true;
  }
  onSubmenuHidden() {
    this.menuItemsShown = false;
  }
  
}
