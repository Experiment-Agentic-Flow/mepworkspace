import { Component, EventEmitter, Output } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { filter, map, take, withLatestFrom } from 'rxjs/operators';
import { ConnectFileOrFolderItem, FILE_TYPE, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModelsFacade, ModelsService } from '@hcworkspace/livecount/models/data-access';
import { MODEL_3D_ACCEPTED_FILE_EXTENSIONS, Model3D } from '@hcworkspace/livecount/models/model';
import { Guid } from 'guid-typescript';
import {
  excludeFilesAndEmptyFoldersAndSortByName,
  mapToConnectFileOrFolderItems,
} from '@hcworkspace/shared/platform/project-files/util';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-add-models',
  templateUrl: './add-models.component.html',
  styleUrls: ['./add-models.component.scss'],
})
export class AddModelsComponent {
  @Output() close = new EventEmitter();

  readonly addFromFileTabId = 'addFromFileId';
  activeTabId = this.addFromFileTabId;
  readonly uploadTabId = 'uploadModelId';
  readonly selectedFileIds$ = new BehaviorSubject<string[]>([]);
  readonly activeFolderId$ = new BehaviorSubject<string>('');
  readonly documentManagerRouteLink = this.stateService.documentManagerRouteLink;
  selectedEstimateId: string;
  selectedEstimateName: string;
  selectedProjectId: string;
  selectedCustomerId: string;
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

  readonly modelsFilesOrFolders$ = combineLatest([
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
          return MODEL_3D_ACCEPTED_FILE_EXTENSIONS.includes(extensionOfFile);
        } else {
          return true;
        }
      });

      return excludeFilesAndEmptyFoldersAndSortByName(itemsFilteredByExtension);
    })
  );

  readonly projectIsEmpty$ = this.modelsFilesOrFolders$.pipe(
    map((filesOrFolders) => {
      return filesOrFolders.length < 1;
    })
  );

  readonly activeFiles$ = combineLatest([this.modelsFilesOrFolders$, this.activeFolderId$, this.selectedFileIds$]).pipe(
    map(([modelsFilesOrFolders, activeFolderId, selectedFileIds]) => {
      return modelsFilesOrFolders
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
    private readonly stateService: StateService,
    private readonly modelsFacade: ModelsFacade,
    private readonly modelsService: ModelsService,
    private translocoService: TranslocoService,
  ) {
    this.fileName = this.translocoService.translate(`${featureScopeName}.newModelList.modelName`);

    this.stateService.customerId$.pipe(take(1)).subscribe((customerId) => {
      this.selectedCustomerId = customerId;
    });

    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
      this.selectedEstimateId = selectedEstimate.id;
    });

    this.stateService.selectedProject$.pipe(takeUntilDestroyed()).subscribe((selectedProject) => {
      this.selectedProjectId = selectedProject.id;
      this.stateService.getFilesAndFolders();
      this.rootFolderId = selectedProject.rootId;
    });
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

    this.modelsFilesOrFolders$.pipe(take(1)).subscribe((filesOrFolders) => {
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

  cancelAddModelsModal() {
    this.activeTabId = this.addFromFileTabId;
    this.close.emit();
  }

  onTabChange(event) {
    this.activeTabId = event.detail;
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

  addMoreDrawings() {
    this.uploadInProgress = false;
    this.uploadMoreEnabled = false;
    this.filesToUpload = [];
  }

  addModels() {
    this.close.emit();

    this.modelsFilesOrFolders$
      .pipe(
        withLatestFrom(this.selectedFileIds$),
        map(([modelsFilesOrFolders, selectedFileIds]) => {
          return modelsFilesOrFolders.filter((file) => selectedFileIds.includes(file.id));
        }),
        take(1),
        filter((files) => files.length > 0)
      )
      .subscribe((selectedFiles) => {
        const downloadAllFilesPromises = selectedFiles.map((file) => {
          const downloadFilePromise = this.modelsService.downloadConnectFile(file.id).then((blob) => {
            return { blob, fileName: file.name, connectFileId: file.id };
          });
          return downloadFilePromise;
        });

        Promise.all(downloadAllFilesPromises)
          .then((files) => {
            if (files.length > 0) {
              files.forEach((file) => {
                const model: Model3D = {
                  id: file.connectFileId + '-' + Guid.create().toString(),
                  name: file.fileName.split('.')[0],
                  thumbnailPath: file.fileName,
                  status: '0',
                  createdDate: new Date().toUTCString(),
                  estimateId: this.selectedEstimateId,
                  projectId: this.selectedProjectId,
                  customerId: this.selectedCustomerId,
                };
                this.modelsFacade.addModel(model);
              });
            }
          })
          .catch((error) => {
            console.log(error);
          });
      });
  }
}
