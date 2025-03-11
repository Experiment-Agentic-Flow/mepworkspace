import { Component, EventEmitter, Output } from '@angular/core';
import { StateService } from '../../../application-services/state.service';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { catchError, filter, map, shareReplay, take, withLatestFrom } from 'rxjs/operators';
import { ConnectFileOrFolderItem, FILE_TYPE, FileOrFolderSelectionDisabledInfo, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModelsFacade, ModelsService } from '@hcworkspace/livecount/models/data-access';
import { MODEL_3D_ACCEPTED_FILE_EXTENSIONS } from '@hcworkspace/livecount/models/model';
import {
  excludeFilesAndEmptyFoldersAndSortByName,
  mapToConnectFileOrFolderItems,
} from '@hcworkspace/shared/platform/project-files/util';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { FileProcessingStatus, ProcessedStatusCode } from '@hcworkspace/shared/platform/projects/model';

@Component({
  selector: 'mep-select-model',
  templateUrl: './select-model.component.html',
  styleUrls: ['./select-model.component.scss'],
  standalone: false
})
export class SelectModelComponent {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<{
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
  }>();

  readonly selectedFileIds$ = new BehaviorSubject<string[]>([]);
  readonly activeFolderId$ = new BehaviorSubject<string>('');
  readonly documentManagerRouteLink = this.stateService.documentManagerRouteLink;
  selectedEstimateId: string;
  selectedEstimateName: string;
  selectedProjectId: string;
  selectedCustomerId: string;
  rootFolderId: string;
  fileName: string;

  readonly modelsFilesOrFolders$ = combineLatest([
    this.stateService.filesAndFolders$,
    this.stateService.selectedProject$,
  ]).pipe(
    map(([filesAndFolders, selectedProject]) => {
      const fileOrFolderItems: ConnectFileOrFolderItem[] = mapToConnectFileOrFolderItems(filesAndFolders, undefined, []);

      const rootFolder = <ConnectFileOrFolderItem>{
        id: selectedProject.rootId,
        name: selectedProject.name,
        parentId: undefined,
        type: FOLDER_TYPE,
        selected: false,
        isAdded: false,
        icon: './assets/shared/images/folder-project.svg',
        expanded: true,
      };
      fileOrFolderItems.push(rootFolder);

      const itemsFilteredByExtension = fileOrFolderItems.reduce((acc, fileOrFolder) => {
        if (fileOrFolder.type === FOLDER_TYPE) {
          acc.push(fileOrFolder)
        } else {
          const extensionOfFile = fileOrFolder.name.split('.').pop().toLowerCase();
          if(MODEL_3D_ACCEPTED_FILE_EXTENSIONS.includes(extensionOfFile)) {
            acc.push({
              ...fileOrFolder,
              selectionDisabled$: this.initializeSelectionDisabledObservable(fileOrFolder)
            })
          }
        }
        return acc;
      }, [] as ConnectFileOrFolderItem[]);

      return excludeFilesAndEmptyFoldersAndSortByName(itemsFilteredByExtension);
    })
  );

  constructor(
    private readonly stateService: StateService,
    private readonly modelsService: ModelsService,
    private translocoService: TranslocoService,
    private modelsFacade: ModelsFacade,
    private readonly projectsApi: ProjectsApi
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

  private initializeSelectionDisabledObservable(fileOrFolder: ConnectFileOrFolderItem): Observable<FileOrFolderSelectionDisabledInfo> {
    return new Observable<FileOrFolderSelectionDisabledInfo>(observer => {
      // Emit the initial value immediately
      observer.next({ disabled: true });

      // Make the network call and emit the result
      this.projectsApi.getFileProcessingStatus(fileOrFolder.id, 'trb')
        .pipe(
          catchError(() => of({ fileId: fileOrFolder.id, status: -1 } as FileProcessingStatus))
        ).subscribe(
          fileStatusInfo => {
            const shouldDisabled = fileStatusInfo.status !== ProcessedStatusCode;
            observer.next({
              disabled: shouldDisabled,
              disabledReason: shouldDisabled
                ? `This file needs to be converted to TrimBIM format before it can be added to a job.
                   To check status or initiate the conversion open this file in Trimble Connect or at Document Manager in LiveCount.`
                : '',
            });
            observer.complete();
          }
        );
    }).pipe(
      shareReplay(1)
    );
  }

  onFileSelectionChanged(files: ConnectFileOrFolderItem[]) {
    const selectedFileIds = files.filter((file) => file.type === FILE_TYPE).map((file) => file.id);
    this.selectedFileIds$.next(selectedFileIds);
  }

  cancelAddModelsModal() {
    this.close.emit();
  }

  onContinueToAddItemTypes() {
    let allFilesPromises;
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
        allFilesPromises = selectedFiles.map((file) => {
          this.modelsFacade.loadModelProperties(file.id);
          const filePromise = this.modelsService.loadConnectFileThumbnail(file.id).then((blob) => {
            return { blob, fileName: file.name, connectFileId: file.id };
          });
          return filePromise;
        });
      });
    this.continue.emit({
      allFilesPromises: allFilesPromises,
      selectedCustomerId: this.selectedCustomerId,
      selectedEstimateId: this.selectedEstimateId,
      selectedProjectId: this.selectedProjectId,
    });
  }
}
