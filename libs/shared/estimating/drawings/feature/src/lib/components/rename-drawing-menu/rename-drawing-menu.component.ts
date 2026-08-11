import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { RenameMenuOptions } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Component({
  selector: 'mep-rename-drawing-menu',
  templateUrl: './rename-drawing-menu.component.html',
  styleUrls: ['./rename-drawing-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RenameDrawingMenuComponent {
  @Output() selectedOption = new EventEmitter<RenameMenuOptions>();

  onSelectManualRename(event: Event) {
    this.selectedOption.emit(RenameMenuOptions.ManualRename);
    this.stopEventPropagation(event);
  }

  onSelectAutoRename(event: Event) {
    this.selectedOption.emit(RenameMenuOptions.AutoRename);
    this.stopEventPropagation(event);
  }

  private stopEventPropagation(event: Event) {
    event.stopPropagation();
    event.preventDefault();
  }
}
