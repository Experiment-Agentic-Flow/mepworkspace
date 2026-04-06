import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StateService } from '../../../application-services/state.service';
import { combineLatest, concat, Observable, of } from 'rxjs';
import { catchError, filter, map, shareReplay, take } from 'rxjs/operators';
import {
  ConnectFileOrFolderItem,
  FileOrFolderSelectionDisabledInfo,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModelsFacade, ModelsService } from '@hcworkspace/livecount/models/data-access';
import { MODEL_3D_ACCEPTED_FILE_EXTENSIONS } from '@hcworkspace/livecount/models/model';
import {
  excludeFilesAndEmptyFoldersAndSortByName,
  mapToConnectFileOrFolderItems,
} from '@hcworkspace/shared/platform/project-files/util';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { FileProcessingStatus, ProcessedStatusCode } from '@hcworkspace/shared/platform/projects/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FileWithVersions } from '@hcworkspace/livecount/models/model';
import { ModelFileVersionSelectorComponent } from '../model-file-version-selector/model-file-version-selector.component';

@Component({
  selector: 'mep-select-model',
  standalone: true,
  templateUrl: './select-model.component.html',
  styleUrls: ['./select-model.component.scss'],
  imports: [CommonModule, TranslocoDirective, ModelFileVersionSelectorComponent],
})
export class SelectModelComponent {
  @Input() isAddNewVersion = false;
  @Input() modelName!: string;
  @Output() modelSelected = new EventEmitter<{
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
      versionId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
  }>();

  readonly isVersioningEnabled = this.featureFlagsApi.getFlagStatus('LC_3DQTO_ModelVersions');
  readonly documentManagerRouteLink = this.stateService.documentManagerRouteLink;
  selectedEstimateId: string;
  selectedEstimateName: string;
  selectedProjectId: string;
  selectedCustomerId: string;
  rootFolderId: string;
  private readonly modelSelectionDisabledFileTooltip = this.translocoService.translate(
    `${featureScopeName}.modelSelectionDisabledFileTooltip`
  );

  readonly modelsFilesOrFolders$: Observable<FileWithVersions[]> = combineLatest([
    this.stateService.filesAndFolders$,
    this.stateService.selectedProject$,
  ]).pipe(
    map(([filesAndFolders, selectedProject]) => {
      const fileOrFolderItems: ConnectFileOrFolderItem[] = mapToConnectFileOrFolderItems(
        filesAndFolders,
        undefined,
        []
      );

      const rootFolder: ConnectFileOrFolderItem = {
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

      const itemsWithObservables = fileOrFolderItems.reduce((acc, fileOrFolder) => {
        if (fileOrFolder.type === FOLDER_TYPE) {
          acc.push(fileOrFolder as FileWithVersions);
        } else {
          const extensionOfFile = fileOrFolder.name.split('.').pop().toLowerCase();
          if (MODEL_3D_ACCEPTED_FILE_EXTENSIONS.includes(extensionOfFile)) {
            acc.push({
              ...fileOrFolder,
              selectionDisabled$: this.initializeSelectionDisabledObservable(fileOrFolder),
              ...(this.isVersioningEnabled()
                ? { versionsLoaded$: this.initializeVersionsObservable(fileOrFolder) }
                : {}),
            } as FileWithVersions);
          }
        }
        return acc;
      }, [] as FileWithVersions[]);

      return excludeFilesAndEmptyFoldersAndSortByName(itemsWithObservables) as FileWithVersions[];
    })
  );

  constructor(
    private readonly stateService: StateService,
    private readonly modelsService: ModelsService,
    private translocoService: TranslocoService,
    private modelsFacade: ModelsFacade,
    private readonly projectsApi: ProjectsApi,
    private readonly featureFlagsApi: FeatureFlagsApi
  ) {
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

  private initializeVersionsObservable(file: ConnectFileOrFolderItem): Observable<FileWithVersions> {
    return concat(
      of(file as FileWithVersions), //emits immediately with no versions
      this.projectsApi.getFileVersions(file.id).pipe(
        //API call fires, emits the enriched file with versions when ready
        map((versions) =>
          versions?.length > 1 ? ({ ...file, versions } as FileWithVersions) : (file as FileWithVersions)
        ),
        catchError(() => of(file as FileWithVersions))
      )
    ).pipe(shareReplay(1));
  }

  private initializeSelectionDisabledObservable(
    fileOrFolder: ConnectFileOrFolderItem
  ): Observable<FileOrFolderSelectionDisabledInfo> {
    return concat(
      of({ disabled: true }), //emits immediately with disabled state
      this.projectsApi.getFileProcessingStatus(fileOrFolder.id, 'trb').pipe(
        catchError(() => of({ fileId: fileOrFolder.id, status: -1 } as FileProcessingStatus)),
        map((fileStatusInfo) => {
          const shouldDisable = fileStatusInfo.status !== ProcessedStatusCode;

          return {
            disabled: shouldDisable,
            disabledReason: shouldDisable ? this.modelSelectionDisabledFileTooltip : '',
          };
        })
      )
    ).pipe(shareReplay(1));
  }

  onModelVersionSelected({ file: selectedFile }: { file: FileWithVersions; versionId: string }): void {
    if (selectedFile) {
      this.modelsFilesOrFolders$
        .pipe(
          take(1),
          map((modelsFilesOrFolders) => modelsFilesOrFolders.find((file) => file.id === selectedFile.id)),
          filter((file): file is ConnectFileOrFolderItem => !!file)
        )
        .subscribe((file) => {
          const filePromise = this.modelsService.loadConnectFileThumbnail(file.id, file.versionId).then((blob) => ({
            blob,
            fileName: file.name,
            connectFileId: file.id,
            versionId: file.versionId,
          }));

          this.emitModelSelection([filePromise]);
        });
    } else {
      this.emitModelSelection([]);
    }
  }

  private emitModelSelection(
    allFilesPromises: Promise<{ blob: Blob; fileName: string; connectFileId: string; versionId: string }>[]
  ) {
    this.modelSelected.emit({
      allFilesPromises,
      selectedCustomerId: this.selectedCustomerId,
      selectedEstimateId: this.selectedEstimateId,
      selectedProjectId: this.selectedProjectId,
    });
  }
}
