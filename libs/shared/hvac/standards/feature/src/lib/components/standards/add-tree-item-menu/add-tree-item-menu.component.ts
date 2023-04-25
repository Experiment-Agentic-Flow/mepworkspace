import { Component, HostListener, Output, OnInit, EventEmitter } from '@angular/core';

@Component({
  selector: 'add-tree-item-menu',
  templateUrl: './add-tree-item-menu.component.html',
  styleUrls: ['./add-tree-item-menu.component.scss']
})
// This component is necessary to enable the hide menu fuctionality when the user clicks outside the menu area, 
// since clickInside and clickout are 'locked' to the component 'surface'
export class AddTreeItemMenuComponent {
  @Output() onOutsideClick = new EventEmitter(); // Used to hide the menu, triggered when the user clicks outside the component
  @Output() onAddStandardClick = new EventEmitter();  // Triggered when the user clicks the Add Standard menu item
  @Output() onAddPressureClick = new EventEmitter(); // Triggered when the user clicks the Add Pressure menu item
  private clickedInside = true;

  constructor() {}

  @HostListener('click')
  clickInside() {
    console.log('AddTreeItemMenuComponent', 'clickInside'); //TODO logging

    this.clickedInside = true;
  }

  @HostListener('document:click', ['$event'])
  clickout() {
    console.log('AddTreeItemMenuComponent', 'clickout', this.clickedInside); //TODO logging

    if (!this.clickedInside) {
      this.onOutsideClick?.emit();
    }
    this.clickedInside = false;
  }

  openAddStandardDialog(): void {
    console.log('AddTreeItemMenuComponent', 'openAddStandardDialog'); //TODO logging
    this.onOutsideClick?.emit();
    this.onAddStandardClick?.emit();
  }

  openAddPressureDialog(): void {
    console.log('AddTreeItemMenuComponent', 'openAddPressureDialog'); //TODO logging
    this.onOutsideClick?.emit();
    this.onAddPressureClick?.emit();
  }
}
