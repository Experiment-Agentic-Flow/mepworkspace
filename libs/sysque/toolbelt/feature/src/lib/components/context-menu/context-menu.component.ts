import { Component, EventEmitter, Output, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.scss'],
})
export class ContextMenuComponent {
  @Input() system: string;
  @Input() menuItems: any[];
  @Input() selectable: boolean = false;
  @Input() target: string;
  @Output() contextMenuItemSelected = new EventEmitter<string>();
  isContextMenuVisible = false;

  constructor() {}

  showContextMenu(event: MouseEvent) {
    console.log(event);
    console.log(this.menuItems);
    
    
    event.stopPropagation();

    if (this.isContextMenuVisible) {
      this.hideContextMenu();
    } else {
      this.isContextMenuVisible = true;
      document.addEventListener('click', this.hideContextMenu.bind(this));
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
