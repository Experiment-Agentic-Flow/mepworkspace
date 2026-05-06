import { Component, EventEmitter, Inject, OnDestroy, Output, ViewChild } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  ACCEPTED_FILE_EXTENSIONS,
  ConnectFileOrFolderItem,
  FILE_TYPE,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import {
  excludeFilesAndEmptyFoldersAndSortByName,
  mapToConnectFileOrFolderItems,
} from '@hcworkspace/shared/platform/project-files/util';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { NO_ACCESS } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, Subject, combineLatest, firstValueFrom } from 'rxjs';
import { filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { AddDrawingsAutoRenameCheckboxComponent } from '../add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component';

@Component({
  selector: 'mep-add-drawings',
  templateUrl: './add-drawings.component.html',
  styleUrls: ['./add-drawings.component.scss'],
  standalone: false,
})
export class AddDrawingsComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  @ViewChild('autoRenameCheckbox') autoRenameCheckbox?: AddDrawingsAutoRenameCheckboxComponent;
  readonly addFromFileTabId = 'addFromFileId';
  activeTabId = this.addFromFileTabId;
  readonly uploadTabId = 'uploadDrawingId';
  readonly unsubscribe$ = new Subject<void>();
  selectedEstimateName: string;
  selectedEstimateId: string;
  readonly selectedFileIds$ = new BehaviorSubject<string[]>([]);
  readonly activeFolderId$ = new BehaviorSubject<string>('');
  readonly hideAddedDrawings$ = new BehaviorSubject<boolean>(false);
  readonly isAutoRenameEnabled = this.drawingsFacade.isAutoRenameEnabled;
  readonly isDrawingExtractionEnabled = this.drawingsFacade.runTitleBlockExtraction;
  readonly FILE_TYPE = FILE_TYPE;
  readonly documentManagerRouteLink = this.config.documentManagerRouteLink;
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
    this.projectsApi.filesAndFolders$,
    this.projectsApi.selectedProject$,
    this.drawingsFacade.allActiveAndInactiveDrawings$,
    this.hideAddedDrawings$,
  ]).pipe(
    map(([filesAndFolders, selectedProject, drawings, hideAddedDrawings]) => {
      const addedConnectFileIds = drawings.map((drawing) => drawing.connectFileId).filter(Boolean);
      const fileOrFolderItems: ConnectFileOrFolderItem[] = mapToConnectFileOrFolderItems(
        filesAndFolders,
        undefined,
        addedConnectFileIds
      );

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

      const filteredItems = fileOrFolderItems.filter((fileOrFolder) => {
        if (fileOrFolder.type !== FILE_TYPE) {
          return true;
        }
        if (hideAddedDrawings && fileOrFolder.isAdded) {
          return false;
        }
        const extensionOfFile = fileOrFolder.name.split('.').pop().toLowerCase();
        return ACCEPTED_FILE_EXTENSIONS.includes(extensionOfFile);
      });

      return excludeFilesAndEmptyFoldersAndSortByName(filteredItems);
    })
  );

  constructor(
    private readonly drawingsFacade: DrawingsFacade,
    private readonly projectFilesFacade: ProjectFilesFacade,
    private readonly projectsApi: ProjectsApi,
    private estimatesApi: EstimatesApi,
    private readonly translocoService: TranslocoService,
    @Inject(SHARED_ESTIMATING_DRAWINGS_CONFIG) private readonly config
  ) {
    this.fileName = this.translocoService.translate(`${featureScopeName}.newDrawingList.drawingName`);

    this.estimatesApi.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
      this.selectedEstimateId = selectedEstimate.id;
    });

    this.projectsApi.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
      this.projectsApi.getFilesAndFolders();
      this.rootFolderId = selectedProject?.rootId;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onFileSelectionChanged(files: ConnectFileOrFolderItem[]) {
    const selectedFileIds = files.filter((file) => file.type === FILE_TYPE).map((file) => file.id);
    this.selectedFileIds$.next(selectedFileIds);
  }

  cancelAddDrawingsModal() {
    this.activeTabId = this.addFromFileTabId;
    this.close.emit();
  }

  onTabChange(event) {
    this.activeTabId = event.detail;
  }

  onToggleHideAddedDrawings($event: { value: boolean }) {
    this.hideAddedDrawings$.next($event?.value);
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
          const downloadFilePromise = this.projectFilesFacade.downloadConnectFile(file.id).then((blob) => {
            return {
              blob,
              fileName: file.name,
              connectFileId: file.id,
            };
          });
          return downloadFilePromise;
        });
        Promise.all(downloadAllFilesPromises)
          .then((files) => {
            if (files.length > 0) {
              const isAutoRenameEnabled = this.isDrawingExtractionEnabled() ? this.isAutoRenameEnabled() : false;
              const autoRenameValues = isAutoRenameEnabled && this.autoRenameCheckbox
                ? this.autoRenameCheckbox.getAutoRenameValues()
                : { prefix: '', suffix: '' };

              this.drawingsFacade.uploadDrawings(
                files,
                this.selectedEstimateId,
                isAutoRenameEnabled,
                autoRenameValues.prefix,
                autoRenameValues.suffix
              );

              if (this.autoRenameCheckbox) {
                this.autoRenameCheckbox.clear();
              }
            }
          })
          .catch((error) => {
            console.log(error);
          });
      });
  }

  async onFileUploaded(file: File) {
    this.isDropZoneActive = false;
    this.uploadInProgress = true;

    const fileToUpload = { name: file.name, uploadInProgress: true, uploadSuccessIcon: true };
    this.filesToUpload.push(fileToUpload);

    try {
      const connectFileIdPromise = this.uploadFileToSelectedProject(file);
      const isAutoRenameEnabled = this.isDrawingExtractionEnabled() ? this.isAutoRenameEnabled() : false;
      const autoRenameValues = isAutoRenameEnabled && this.autoRenameCheckbox
        ? this.autoRenameCheckbox.getAutoRenameValues()
        : { prefix: '', suffix: '' };

      await this.drawingsFacade.uploadDrawings(
        [
          {
            blob: file,
            fileName: file.name,
            connectFileId: connectFileIdPromise,
          },
        ],
        this.selectedEstimateId,
        isAutoRenameEnabled,
        autoRenameValues.prefix,
        autoRenameValues.suffix
      );

      if (this.autoRenameCheckbox) {
        this.autoRenameCheckbox.clear();
      }

      this.uploadMoreEnabled = true;

      fileToUpload.uploadInProgress = false;
    } catch (error) {
      fileToUpload.uploadInProgress = false;
      fileToUpload.uploadSuccessIcon = false;
      console.error(error);
    }
  }

  /**
   * @returns uploaded Connect file id, or undefined if the file could not be uploaded
   */
  private async uploadFileToSelectedProject(file: File): Promise<string> {
    const selectedProject = await firstValueFrom(this.projectsApi.selectedProject$);
    if (selectedProject.access === NO_ACCESS) {
      return undefined;
    }

    const permissionDeniedProjectsIds = await firstValueFrom(this.projectsApi.permissionDeniedProjectsIds$);
    const permissionDenied = permissionDeniedProjectsIds.includes(selectedProject.id);
    if (permissionDenied) {
      return undefined;
    }

    const { connectFileIdPromise } = await this.projectFilesFacade.uploadFileToConnect(file, selectedProject.rootId);
    return connectFileIdPromise;
  }

  addMoreDrawings() {
    this.uploadInProgress = false;
    this.uploadMoreEnabled = false;
    this.filesToUpload = [];
  }
}
