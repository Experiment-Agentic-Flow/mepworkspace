import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ACCEPTED_FILE_EXTENSIONS, DrawingFileOrFolder, FILE_TYPE } from '../../models/drawing-file-or-folder';

@Component({
  selector: 'mep-add-drawings',
  templateUrl: './add-drawings.component.html',
  styleUrls: ['./add-drawings.component.scss'],
})
export class AddDrawingsComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  drawingsFilesOrFolders$: Observable<DrawingFileOrFolder[]>;
  readonly addFromFileTabId = 'addFromFileId';
  activeTabId = this.addFromFileTabId;
  readonly uploadTabId = 'uploadDrawingId';
  readonly unsubscribe$ = new Subject();
  selectedEstimateName: string;
  selectedFileIds: string[] = [];
  activeFolderId: string;
  FILE_TYPE = FILE_TYPE;

  constructor(private stateService: StateService) {
    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
    });

    this.stateService.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
      const selectedProjectId = selectedProject.id;
      const rootId = selectedProject.rootId;

      this.stateService.getFilesAndFolders(selectedProjectId);

      this.drawingsFilesOrFolders$ = this.stateService.filesAndFolders$.pipe(
        map((filesAndFolders) => {
          const drawingsFilesOrFolders: DrawingFileOrFolder[] = filesAndFolders.map((fileOrFolder) => {
            return {
              id: fileOrFolder.id,
              name: fileOrFolder.nm,
              parentId: fileOrFolder.pid === rootId ? undefined : fileOrFolder.pid,
              type: fileOrFolder.tp,
              selected: false,
            };
          });

          return this.filterFoldersWithoutDrawings(drawingsFilesOrFolders);
        })
      );
    });
  }

  private filterFoldersWithoutDrawings(allFoldersAndFiles: DrawingFileOrFolder[]) {
    const filteredFolderItems: DrawingFileOrFolder[] = [];

    for (let fileFolderItem of allFoldersAndFiles) {
      if (fileFolderItem.type !== FILE_TYPE) {
        continue;
      }

      const extensionOfFile = fileFolderItem.name.split('.').pop().toLowerCase();
      if (!ACCEPTED_FILE_EXTENSIONS.includes(extensionOfFile)) {
        continue;
      }

      this.addParentFolderRecursive(allFoldersAndFiles, filteredFolderItems, fileFolderItem);
      filteredFolderItems.push(fileFolderItem);
    }

    return filteredFolderItems;
  }

  private addParentFolderRecursive(
    allFoldersAndFiles: DrawingFileOrFolder[],
    filteredFolderItems: DrawingFileOrFolder[],
    fileOrFolder: DrawingFileOrFolder
  ) {
    if (!fileOrFolder.parentId || filteredFolderItems.some((item) => item.id === fileOrFolder.parentId)) {
      return;
    }

    const parentFolder = allFoldersAndFiles.find((item) => item.id === fileOrFolder.parentId);

    filteredFolderItems.push(parentFolder);
    this.addParentFolderRecursive(allFoldersAndFiles, filteredFolderItems, parentFolder);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  activateFolder(folderId: string) {
    this.activeFolderId = folderId;
  }

  onFileSelectionChanged(file: DrawingFileOrFolder) {
    file.selected = !file.selected;

    const shouldBeSelected = file.selected;
    if (shouldBeSelected) {
      this.selectedFileIds = [...this.selectedFileIds, file.id];
    } else {
      this.selectedFileIds = this.selectedFileIds.filter((selectedFileId) => selectedFileId !== file.id);
    }
  }

  cancelAddDrawingsModal() {
    this.activeTabId = this.addFromFileTabId;
    this.close.emit();
  }

  onTabChange(event) {
    this.activeTabId = event.detail;
  }
}
