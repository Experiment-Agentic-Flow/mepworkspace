import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';
import { DxDropDownBoxComponent } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-drawings-folder-options',
  templateUrl: './drawings-folder-options.component.html',
  styleUrls: ['./drawings-folder-options.component.scss'],
})
export class DrawingFolderOptionsComponent implements OnInit {
  @Output() closeDropdown: EventEmitter<any> = new EventEmitter<any>();

  drawingsFilesOrFolders$: Observable<ConnectFileOrFolderItem[]>;
  currentDrawingsSelection$: Observable<
    { type: 'all' } | { type: 'unmanaged' } | { type: 'folder'; id: string; name: string }
  >;

  constructor(private drawingsFacade: DrawingsFacade) {}

  ngOnInit(): void {
    this.drawingsFilesOrFolders$ = this.drawingsFacade.drawingsFilesAndFolders$;
    this.currentDrawingsSelection$ = this.drawingsFacade.currentDrawingsSelection$;
  }

  onUnmanagedDrawingSelection() {
    this.closeDropdown.emit();
    this.drawingsFacade.setCurrentDrawingsSelection({ type: 'unmanaged' });
  }

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
    if (!folder || !folder.selected) {
      this.onSelectAll();
      return;
    }

    this.closeDropdown.emit();

    this.drawingsFacade.setCurrentDrawingsSelection({ type: 'folder', id: folder.id, name: folder.name });
  }

  onSelectAll() {
    this.closeDropdown.emit();
    this.drawingsFacade.setCurrentDrawingsSelection({ type: 'all' });
  }
}
