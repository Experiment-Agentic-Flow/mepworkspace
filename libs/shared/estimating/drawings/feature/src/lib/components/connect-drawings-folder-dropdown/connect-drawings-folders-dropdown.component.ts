import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';
import { DxDropDownBoxComponent } from 'devextreme-angular';
import { Observable, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-connect-drawings-folders-dropdown',
  templateUrl: './connect-drawings-folders-dropdown.component.html',
  styleUrls: ['./connect-drawings-folders-dropdown.component.scss'],
})
export class ConnectDrawingsDropdownFoldersComponent implements OnInit, OnDestroy {
  @ViewChild(DxDropDownBoxComponent, { static: false }) dropDownBox: DxDropDownBoxComponent;

  activeDropdownSelection: string;
  activeDrawingsConnectFolder: { id: string; name: string };
  drawingsFilesOrFolders$: Observable<ConnectFileOrFolderItem[]>;
  selectedFileIds: string[];
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private drawingsFacade: DrawingsFacade, private stateService: StateService) {}

  ngOnInit(): void {
    this.stateService.getFilesAndFolders();
    this.drawingsFilesOrFolders$ = this.drawingsFacade.drawingsFilesAndFolders$;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onUnmanagedDrawingSelection() {
    this.closeDropdown();
    this.drawingsFacade.setConnectFolderDropdownSelectedValue({ type: 'unmanaged' });
  }

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
    this.closeDropdown();

    if (!folder || !folder.selected) {
      this.onSelectAll();
      return;
    }

    this.drawingsFacade.setConnectFolderDropdownSelectedValue({ type: 'folder', id: folder.id, name: folder.name });
  }

  onSelectAll() {
    this.closeDropdown();
    this.drawingsFacade.setConnectFolderDropdownSelectedValue({ type: 'all' });
  }

  private closeDropdown() {
    this.dropDownBox.instance.close();
  }
}
