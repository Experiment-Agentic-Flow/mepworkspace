import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem, FILE_TYPE, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { DxDropDownBoxComponent } from 'devextreme-angular';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { FoldersTreeViewService } from '../../services/folders-tree-view.service';
import { TranslocoService } from '@ngneat/transloco';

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

  constructor(
    private drawingsFacade: DrawingsFacade,
    private stateService: StateService,
    private foldersTreeViewService: FoldersTreeViewService,
    private translocoService: TranslocoService
  ) {
    this.drawingsFacade.connectFolderDropdownSelectedValue$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      if (value) {
        switch (value.type) {
          case 'all':
            this.activeDropdownSelection = this.translocoService.translate(
              'drawingsFeature.newDrawingList.allDrawings'
            );
            this.activeDrawingsConnectFolder = undefined;
            break;
          case 'unmanaged':
            this.activeDropdownSelection = 'Unmanaged drawings';
            this.activeDrawingsConnectFolder = undefined;
            break;
          case 'folder':
            this.activeDropdownSelection = value.name;
            this.activeDrawingsConnectFolder = { id: value.id, name: value.name };
          default:
            break;
        }
      }
    });
  }

  ngOnInit(): void {
    this.stateService.getFilesAndFolders();

    this.drawingsFilesOrFolders$ = combineLatest([
      this.foldersTreeViewService.drawingsFilesOrFolders$,
      this.drawingsFacade.allDrawings$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([filesAndFolders, drawings]) => {
        if (drawings.length === 0) {
          return [];
        }

        const drawingsConnectFileIds = drawings.map((fileFolderItem) => fileFolderItem.connectFileId).filter(Boolean);
        const filteredFolderItems = filesAndFolders.filter(
          (item) => item.type == FOLDER_TYPE || drawingsConnectFileIds?.includes(item.id)
        );

        return this.foldersTreeViewService.filterFoldersWithoutDrawings(filteredFolderItems);
      })
    );
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onUnmanagedDrawingSelection() {
    this.drawingsFacade.setConnectFolderDropdownSelectedValue({ type: 'unmanaged' }, null);
  }

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
    this.dropDownBox.instance.close();

    if (!folder || !folder.selected) {
      this.onSelectAll();
      return;
    }

    this.drawingsFilesOrFolders$.pipe(take(1)).subscribe((filesOrFolders) => {
      const selectedFiles: ConnectFileOrFolderItem[] = [];
      filesOrFolders.forEach((fileOrFolder) => {
        if (fileOrFolder.type === FILE_TYPE && FoldersTreeViewService.isFileOrFolderInFolder(fileOrFolder, folder.id)) {
          selectedFiles.push(fileOrFolder);
        }
      });
      this.drawingsFacade.setConnectFolderDropdownSelectedValue(
        { type: 'folder', id: folder.id, name: folder.name },
        selectedFiles
      );
    });
  }

  onSelectAll() {
    this.drawingsFacade.setConnectFolderDropdownSelectedValue({ type: 'all' }, null);
  }
}
