import { Component, EventEmitter, Output } from '@angular/core';
import { RenameMenuOptions } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Component({
  selector: 'mep-rename-drawing-menu',
  templateUrl: './rename-drawing-menu.component.html',
  styleUrls: ['./rename-drawing-menu.component.scss'],
})
export class RenameDrawingMenuComponent {

  @Output() selectedOption = new EventEmitter<RenameMenuOptions>();

  onSelectManualRename() {
    this.selectedOption.emit(RenameMenuOptions.ManualRename);
  }

  onSelectAutoRename() {
    this.selectedOption.emit(RenameMenuOptions.AutoRename);
  }
}
