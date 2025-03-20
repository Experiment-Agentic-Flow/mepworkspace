import { Component, EventEmitter, Output } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  ConnectFileOrFolderItem,
  DrawingsSelectionOptions
} from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-drawings-folder-options',
  templateUrl: './drawings-folder-options.component.html',
  styleUrls: ['./drawings-folder-options.component.scss'],
  standalone: false
})
export class DrawingFolderOptionsComponent {
  @Output() closeDropdown: EventEmitter<any> = new EventEmitter<any>();

  activeDrawingsFilesAndFolders$ = this.drawingsFacade.activeDrawingsFilesAndFolders$;
  currentDrawingsSelection$ = this.drawingsFacade.currentDrawingsSelection$;
  unmanagedActiveDrawings$ = this.drawingsFacade.unmanagedActiveDrawings$;

  constructor(private drawingsFacade: DrawingsFacade) {}

  onUnmanagedDrawingSelection() {
    this.closeDropdown.emit();
    this.drawingsFacade.setCurrentDrawingsSelection({ type: DrawingsSelectionOptions.unmanaged });
  }

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
    if (!folder || !folder.selected) {
      this.onSelectAll();
      return;
    }

    this.closeDropdown.emit();

    this.drawingsFacade.setCurrentDrawingsSelection({
      type: DrawingsSelectionOptions.folder,
      id: folder.id,
      name: folder.name,
    });
  }

  onSelectAll() {
    this.closeDropdown.emit();
    this.drawingsFacade.setCurrentDrawingsSelection({ type: DrawingsSelectionOptions.all });
  }
}
