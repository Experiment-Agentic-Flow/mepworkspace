import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import {
  DrawingsFacade,
  DrawingsService
} from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  excludeFilesAndEmptyFoldersAndSortByName,
  mapToConnectFileOrFolderItems,
} from '@hcworkspace/shared/platform/project-files/util';
import {
  ACCEPTED_FILE_EXTENSIONS,
  ConnectFileOrFolderItem,
  FILE_TYPE,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { BehaviorSubject, combineLatest, Subject } from 'rxjs';
import { filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { scopeName } from '../../transloco.scope';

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
  readonly selectedFileIds$ = new BehaviorSubject<string[]>([]);
  readonly activeFolderId$ = new BehaviorSubject<string>('');
  readonly FILE_TYPE = FILE_TYPE;
  readonly documentManagerRouteLink = this.stateService.documentManagerRouteLink;
  isDropZoneActive = false;
  uploadInProgress = false;
  uploadMoreEnabled = false;
  filesToUpload: {
    name: string;
    uploadInProgress: boolean;
    uploadSuccessIcon: boolean;
  }[] = [];
  rootFolderId: string;
  fileName: string;

  readonly drawingsFilesOrFolders$ = combineLatest([
    this.stateService.filesAndFolders$,
    this.stateService.selectedProject$,
  ]).pipe(
    map(([filesAndFolders, selectedProject]) => {
      const fileOrFolderItems: ConnectFileOrFolderItem[] = mapToConnectFileOrFolderItems(filesAndFolders, undefined);

      const rootFolder = <ConnectFileOrFolderItem>{
        id: selectedProject.rootId,
        name: selectedProject.name,
        parentId: undefined,
        type: FOLDER_TYPE,
        selected: false,
        icon: './assets/shared/images/folder-project.svg',
        expanded: true,
      };
      fileOrFolderItems.push(rootFolder);

      const itemsFilteredByExtension = fileOrFolderItems.filter((fileOrFolder) => {
        if (fileOrFolder.type === FILE_TYPE) {
          const extensionOfFile = fileOrFolder.name.split('.').pop().toLowerCase();
          return ACCEPTED_FILE_EXTENSIONS.includes(extensionOfFile);
        } else {
          return true;
        }
      });

      return excludeFilesAndEmptyFoldersAndSortByName(itemsFilteredByExtension);
    })
  );

  readonly projectIsEmpty$ = this.drawingsFilesOrFolders$.pipe(
    map((filesOrFolders) => {
      return filesOrFolders.length < 1;
    })
  );

  readonly activeFiles$ = combineLatest([
    this.drawingsFilesOrFolders$,
    this.activeFolderId$,
    this.selectedFileIds$,
  ]).pipe(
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

  readonly allActiveFilesSelected$ = this.activeFiles$.pipe(
    map((activeFiles) => {
      return activeFiles.every((activeFile) => activeFile.selected);
    })
  );

  constructor(
    private readonly drawingsFacade: DrawingsFacade,
    private readonly drawingsService: DrawingsService,
    private readonly stateService: StateService,
    private translocoService: TranslocoService,
  ) {
    this.fileName = this.translocoService.translate(`${scopeName}.newDrawingList.drawingName`);

    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
      this.selectedEstimateId = selectedEstimate.id;
    });

    this.stateService.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
      this.stateService.getFilesAndFolders();
      this.rootFolderId = selectedProject.rootId;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  activateFolder(folderId: string) {
    this.activeFolderId$.next(folderId);
  }

  onFileSelectionChanged(file: ConnectFileOrFolderItem) {
    file.selected = !file.selected;

    const shouldBeSelected = file.selected;
    if (shouldBeSelected) {
      this.selectedFileIds$.next([...this.selectedFileIds$.value, file.id]);
    } else {
      this.selectedFileIds$.next(this.selectedFileIds$.value.filter((selectedFileId) => selectedFileId !== file.id));
    }
  }

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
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
          const downloadFilePromise = this.drawingsService.downloadConnectFile(file.id).then((blob) => {
            return { blob, fileName: file.name, connectFileId: file.id };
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

  uploadDrawings = async (file: File) => {
    this.isDropZoneActive = false;
    this.uploadInProgress = true;

    const fileToUpload = { name: file.name, uploadInProgress: true, uploadSuccessIcon: true };
    this.filesToUpload.push(fileToUpload);

    try {
      const selectedProject = await this.stateService.selectedProject$.pipe(take(1)).toPromise();

      const { connectFileIdPromise } = await this.drawingsFacade.uploadFileToConnect(file, selectedProject.rootId);
      await this.drawingsFacade.uploadDrawings(
        [{ blob: file, fileName: file.name, connectFileId: connectFileIdPromise }],
        this.selectedEstimateId
      );

      this.uploadMoreEnabled = true;

      fileToUpload.uploadInProgress = false;
    } catch (error) {
      fileToUpload.uploadInProgress = false;
      fileToUpload.uploadSuccessIcon = false;
      console.error(error);
    }
  };

  addMoreDrawings() {
    this.uploadInProgress = false;
    this.uploadMoreEnabled = false;
    this.filesToUpload = [];
  }

  private isFileOrFolderInFolderOrNestedFolder(
    fileOrFolder: ConnectFileOrFolderItem,
    folderId: string,
    allFilesOrFolders: ConnectFileOrFolderItem[]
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
}
