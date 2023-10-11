import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-content-list-container',
  templateUrl: './content-list-container.component.html',
  styleUrls: ['./content-list-container.component.scss'],
})
export class ContentListContainerComponent {
  @Input() categories: string[];
  openAddListItem = false;

  onOpenAddListItem() {
    this.openAddListItem = true;
  }

  onCloseAddListItem() {
    this.openAddListItem = false;
  }
  
}
