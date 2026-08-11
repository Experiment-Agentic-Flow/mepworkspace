import { AsyncPipe } from '@angular/common';
import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem, DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'mep-drawings-folder-options',
  imports: [SharedPlatformProjectFilesFeatureModule, AsyncPipe, TranslocoDirective],
  templateUrl: './drawings-folder-options.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./drawings-folder-options.component.scss'],
})
export class DrawingFolderOptionsComponent {
  @Output() closeDropdown: EventEmitter<any> = new EventEmitter<any>();

  activeDrawingsFilesAndFolders$ = this.drawingsFacade.activeDrawingsFilesAndFolders$;
  currentDrawingsSelection$ = this.drawingsFacade.currentDrawingsSelection$;
  unmanagedActiveDrawings$ = this.drawingsFacade.unmanagedActiveDrawings$;

  constructor(protected drawingsFacade: DrawingsFacade) {}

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
