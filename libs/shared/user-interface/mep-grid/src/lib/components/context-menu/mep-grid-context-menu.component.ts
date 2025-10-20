import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepGridContextMenu } from '../../models/mep-grid-context-menu';

@Component({
  selector: 'mep-grid-context-menu',
  templateUrl: './mep-grid-context-menu.component.html',
  styleUrls: ['./mep-grid-context-menu.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class MepGridContextMenuComponent {
  @Input() rowData: any;
  @Input() menuOptions: MepGridContextMenu[];
  @Output() menuItemClicked = new EventEmitter<{ action: string; rowData: any }>();

  constructor() {}

  onMenuItemClicked(action: string): void {
    this.menuItemClicked.emit({ action, rowData: this.rowData });
  }
}
