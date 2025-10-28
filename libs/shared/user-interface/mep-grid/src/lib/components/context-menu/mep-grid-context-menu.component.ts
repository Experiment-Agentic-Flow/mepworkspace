import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MepGridContextMenu } from '../../models/mep-grid-context-menu';

@Component({
  selector: 'mep-grid-context-menu',
  templateUrl: './mep-grid-context-menu.component.html',
  styleUrls: ['./mep-grid-context-menu.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class MepGridContextMenuComponent<T> {
  @Input() rowData: any;
  @Input() menuOptions: MepGridContextMenu<T>[];
  @Output() menuItemClicked = new EventEmitter<{ action: T }>();

  constructor() {}

  onMenuItemClicked(action: T): void {
    this.menuItemClicked.emit({ action });
  }
}
