import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ACCEPTED_FILE_EXTENSIONS, DrawingFileOrFolder, FILE_TYPE } from '../../models/drawing-file-or-folder';

@Component({
  selector: 'mep-add-drawings',
  templateUrl: './add-drawings.component.html',
  styleUrls: ['./add-drawings.component.scss'],
})
export class AddDrawingsComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  readonly addFromFileTabId = 'addFromFileId';
  activeTabId = this.addFromFileTabId;
  readonly uploadTabId = 'uploadDrawingId';
  readonly unsubscribe$ = new Subject();
  selectedEstimateName: string;
  selectedEstimateId: string;
  selectedFileIds$ = new BehaviorSubject<string[]>([]);
  activeFolderId$ = new BehaviorSubject<string>('');
  FILE_TYPE = FILE_TYPE;
  isDropZoneActive = false;
  textVisible = true;
  progressVisible = false;
  progressValue = 0;
  selectedProject = null;
  uploadInProgress = false;

  drawingsFilesOrFolders$ = combineLatest([
    this.stateService.filesAndFolders$,
    this.stateService.selectedProject$,
  ]).pipe(
    map(([filesAndFolders, selectedProject]) => {
      const drawingsFilesOrFolders: DrawingFileOrFolder[] = filesAndFolders.map((fileOrFolder) => {
        this.selectedProject = selectedProject;
        return {
          id: fileOrFolder.id,
          name: fileOrFolder.nm,
          parentId: fileOrFolder.pid === selectedProject.rootId ? undefined : fileOrFolder.pid,
          type: fileOrFolder.tp,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        };
      });

      const filteredFoldersWithoutDrawings = this.filterFoldersWithoutDrawings(drawingsFilesOrFolders);

      return filteredFoldersWithoutDrawings.sort((a, b) => {
        return a.name.localeCompare(b.name, undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      });
    })
  );

  activeFiles$ = combineLatest([this.drawingsFilesOrFolders$, this.activeFolderId$, this.selectedFileIds$]).pipe(
    map(([drawingsFilesOrFolders, activeFolderId, selectedFileIds]) => {
      return drawingsFilesOrFolders
        .filter((fileOrFolder) => fileOrFolder.parentId === activeFolderId && fileOrFolder.type === FILE_TYPE)
        .map((file) => {
          return {
            ...file,
            selected: selectedFileIds.includes(file.id),
          };
        });
    })
  );

  allActiveFilesSelected$ = this.activeFiles$.pipe(
    map((activeFiles) => {
      return activeFiles.every((activeFile) => activeFile.selected);
    })
  );

  constructor(
    private drawingsFacade: DrawingsFacade,
    private drawingsService: DrawingsService,
    private stateService: StateService
  ) {
    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
      this.selectedEstimateId = selectedEstimate.id;
    });

    this.stateService.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
      this.stateService.getFilesAndFolders();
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
    if (!fileOrFolder?.parentId || filteredFolderItems.some((item) => item.id === fileOrFolder.parentId)) {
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
    this.activeFolderId$.next(folderId);
  }

  onFileSelectionChanged(file: DrawingFileOrFolder) {
    file.selected = !file.selected;

    const shouldBeSelected = file.selected;
    if (shouldBeSelected) {
      this.selectedFileIds$.next([...this.selectedFileIds$.value, file.id]);
    } else {
      this.selectedFileIds$.next(this.selectedFileIds$.value.filter((selectedFileId) => selectedFileId !== file.id));
    }
  }

  onFolderSelectionChanged(folder: DrawingFileOrFolder) {
    // When the folder selection is changed the active files should be the ones of the selection changed folder
    this.activateFolder(folder.id);

    this.drawingsFilesOrFolders$.pipe(take(1)).subscribe((filesOrFolders) => {
      const uniqueSelectedFileIds = new Set(this.selectedFileIds$.value);
      filesOrFolders.forEach((fileOrFolder) => {
        if (
          fileOrFolder.type === FILE_TYPE &&
          this.isFileOrFolderInFolderOrNestedFolder(fileOrFolder, folder.id, filesOrFolders)
        ) {
          if (folder.selected) {
            uniqueSelectedFileIds.add(fileOrFolder.id);
          } else {
            uniqueSelectedFileIds.delete(fileOrFolder.id);
          }
        }
      });
      this.selectedFileIds$.next([...uniqueSelectedFileIds]);
    });
  }

  private isFileOrFolderInFolderOrNestedFolder(
    fileOrFolder: DrawingFileOrFolder,
    folderId: string,
    allFilesOrFolders: DrawingFileOrFolder[]
  ): boolean {
    if (fileOrFolder.parentId === folderId) {
      return true;
    }

    const parentFolder = allFilesOrFolders.find((f) => f.id === fileOrFolder.parentId);
    if (parentFolder) {
      return this.isFileOrFolderInFolderOrNestedFolder(parentFolder, folderId, allFilesOrFolders);
    }

    return false;
  }

  toggleActiveFilesSelection() {
    combineLatest([this.activeFiles$, this.allActiveFilesSelected$])
      .pipe(take(1))
      .subscribe(([activeFiles, allActiveFilesSelected]) => {
        const uniqueSelectedFileIds = new Set(this.selectedFileIds$.value);
        const shouldSelectActiveFiles = !allActiveFilesSelected;
        activeFiles.forEach((activeFile) => {
          if (shouldSelectActiveFiles) {
            uniqueSelectedFileIds.add(activeFile.id);
          } else {
            uniqueSelectedFileIds.delete(activeFile.id);
          }
        });
        this.selectedFileIds$.next([...uniqueSelectedFileIds]);
      });
  }

  cancelAddDrawingsModal() {
    this.activeTabId = this.addFromFileTabId;
    this.close.emit();
  }

  onTabChange(event) {
    this.activeTabId = event.detail;
  }

  addDrawings() {
    this.close.emit();

    this.drawingsFilesOrFolders$
      .pipe(
        withLatestFrom(this.selectedFileIds$),
        map(([drawingsFilesOrFolders, selectedFileIds]) => {
          return drawingsFilesOrFolders.filter((file) => selectedFileIds.includes(file.id));
        }),
        take(1),
        filter((files) => files.length > 0)
      )
      .subscribe((selectedFiles) => {
        const downloadAllFilesPromises = selectedFiles.map((file) => {
          const downloadFilePromise = this.drawingsService.downloadTrimbleConnectFile(file.id).then((blob) => {
            return { blob, fileName: file.name };
          });
          return downloadFilePromise;
        });

        Promise.all(downloadAllFilesPromises)
          .then((files) => {
            if (files.length > 0) {
              this.drawingsFacade.uploadDrawings(files, this.selectedEstimateId);
            }
          })
          .catch((error) => {
            console.log(error);
          });
      });
  }

  onDropZoneEnter(e) {
    if (e.dropZoneElement.id === 'dropzone-external') {
      this.isDropZoneActive = true;
    }
  }

  onDropZoneLeave(e) {
    if (e.dropZoneElement.id === 'dropzone-external') {
      this.isDropZoneActive = false;
    }
  }

  uploadChunk = (file: File) => {
    this.isDropZoneActive = false;
    this.uploadInProgress = true;
    const parentId = this.selectedProject.rootId;

    // this.drawingsFacade
    //   .uploadDrawings([{ blob: file, fileName: file.name }], this.selectedEstimateId)
    //   .then((result) => {
    //     this.drawingsService.uploadTrimbleConnectFile(file, parentId).then((result) => {
    //       this.uploadInProgress = false;
    //     });
    //   })
    //   .catch((err) => {
    //     console.log('');
    //   });

    this.drawingsService
      .uploadTrimbleConnectFile(file, parentId)
      .then((result) => {
        this.drawingsFacade
          .uploadDrawings([{ blob: file, fileName: file.name, /* TODO: pass file id from Connect*/ }], this.selectedEstimateId)
          .then((result) => {
            this.uploadInProgress = false;
          });
      })
      .catch((err) => {
        console.log('Uh-oh!');
      });
  };

  onChunkUploaded(e) {
    this.resetDxFileUploaderIfAllLoaded(e.component);
  }

  private resetDxFileUploaderIfAllLoaded(dxFileUploaderComponent: {
    _files: { _isLoaded: boolean }[];
    reset: () => void;
  }) {
    if (dxFileUploaderComponent._files.every((file) => file._isLoaded)) {
      dxFileUploaderComponent.reset();
    }
  }

  onProgress(e) {
    this.progressValue = (e.bytesLoaded / e.bytesTotal) * 100;
  }

  onUploadStarted() {
    this.progressVisible = true;
  }
}
