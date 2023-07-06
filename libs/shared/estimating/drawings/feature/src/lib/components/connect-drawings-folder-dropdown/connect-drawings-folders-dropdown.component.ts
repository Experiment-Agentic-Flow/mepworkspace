import { Component, OnInit, ViewChild } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';
import { DxDropDownBoxComponent } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-connect-drawings-folders-dropdown',
  templateUrl: './connect-drawings-folders-dropdown.component.html',
  styleUrls: ['./connect-drawings-folders-dropdown.component.scss'],
})
export class ConnectDrawingsDropdownFoldersComponent implements OnInit {
  @ViewChild(DxDropDownBoxComponent, { static: false }) dropDownBox: DxDropDownBoxComponent;

  drawingsFilesOrFolders$: Observable<ConnectFileOrFolderItem[]>;

  constructor(private drawingsFacade: DrawingsFacade, private stateService: StateService) {}

  ngOnInit(): void {
    this.stateService.getFilesAndFolders();
    this.drawingsFilesOrFolders$ = this.drawingsFacade.drawingsFilesAndFolders$;
  }

  onUnmanagedDrawingSelection() {
    this.closeDropdown();
    this.drawingsFacade.setCurrentDrawingsSelection({ type: 'unmanaged' });
  }

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
    if (!folder || !folder.selected) {
      this.onSelectAll();
      return;
    }

    this.closeDropdown();

    this.drawingsFacade.setCurrentDrawingsSelection({ type: 'folder', id: folder.id, name: folder.name });
  }

  onSelectAll() {
    this.closeDropdown();
    this.drawingsFacade.setCurrentDrawingsSelection({ type: 'all' });
  }

  private closeDropdown() {
    this.dropDownBox.instance.close();
  }
}
