import { Component, EventEmitter, Output, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.scss'],
})
export class ContextMenuComponent {
  @Input() system: string;
  @Output() contextMenuItemSelected = new EventEmitter<string>();
  isContextMenuVisible = false;

  showContextMenu(event: MouseEvent) {
    event.preventDefault();
    this.isContextMenuVisible = true;
  }

  hideContextMenu() {
    this.isContextMenuVisible = false;
  }

  addSystem() {
    this.contextMenuItemSelected.emit('Create System');
    this.hideContextMenu();
  }

  editSystem() {
    this.contextMenuItemSelected.emit('Rename System');
    this.hideContextMenu();
  }

  removeSystem() {
    this.contextMenuItemSelected.emit('Remove System');
    this.hideContextMenu();
  }
}
