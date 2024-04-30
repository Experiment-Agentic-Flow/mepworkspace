/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { SystemManagerRowVm } from '../../../models/system-manager-row-vm';
import { GlobalConstants } from '../../../constants/global-constants';
import { SysQueContextMenuComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-context-menu/sysque-context-menu.component';

@Component({
  selector: 'system-manager-row-template',
  templateUrl: './system-manager-row-template.component.html',
  styleUrls: ['./system-manager-row-template.component.scss'],
})
export class SystemManagerRowTemplateComponent {
  @Input() rowVm: SystemManagerRowVm;
  @Input() isChecked: boolean;
  @Input() exportClicked: boolean;
  @Output() checkedChange = new EventEmitter<any>();
  @Output() contextMenuVisibility = new EventEmitter<any>();
  @ViewChild(SysQueContextMenuComponent) contextMenu: SysQueContextMenuComponent;

  public menuItems = [
    { label: GlobalConstants.DuplicateMenuItem, disabled: false, imageSrc: 'assets/img/Duplicate.png' },
    { label: GlobalConstants.RenameMenuItem, disabled: false, imageSrc: 'assets/img/Rename.png' },
    { label: GlobalConstants.SetComponentPriorityMenuItem, disabled: false, imageSrc: 'assets/img/SetPriority.png' },
    { label: GlobalConstants.DeleteMenuItem, disabled: false, imageSrc: 'assets/img/Delete.png' },
  ];

  // This is used only to emit the label of the row where the checkbox was checked
  public onCheckedChange(event: any): void {
    this.checkedChange.emit({ label: this.rowVm.label, detail: event.detail });
  }

  public handleContextMenuVisibility(): void {
    this.contextMenuVisibility.emit(this.rowVm.label);
  }

  public handleContextMenuItem(item: string): void {
    switch (item) {
      case GlobalConstants.DuplicateMenuItem:
        break;
      case GlobalConstants.RenameMenuItem:
        break;
      case GlobalConstants.SetComponentPriorityMenuItem:
        break;
      case GlobalConstants.DeleteMenuItem:
        break;
    }
  }
}
