import { Component, EventEmitter, Output, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.scss'],
})
export class ContextMenuComponent {
  @Input() menuItems: any[];
  @Output() contextMenuItemSelected = new EventEmitter<string>();
  @Input() isContextMenuVisible: boolean;

  constructor() {}

  showContextMenu(event: MouseEvent) {
    event.stopPropagation();

    if (this.isContextMenuVisible) {
      this.hideContextMenu();
    } else {
      this.isContextMenuVisible = true;
      document.addEventListener('click', this.hideContextMenu.bind(this));
    }
  }

  showContextMenu2(event: MouseEvent) {
    event.stopPropagation();
  
    if (this.isContextMenuVisible) {
      this.hideContextMenu();
    } else {
      this.isContextMenuVisible = true;
      // Do not add a click event listener to the document
    }
  }

  hideContextMenu() {
    this.isContextMenuVisible = false;

    document.removeEventListener('click', this.hideContextMenu.bind(this));
  }

  emitEvent(event: string) {
    this.contextMenuItemSelected.emit(event);
    this.hideContextMenu();
  }
}