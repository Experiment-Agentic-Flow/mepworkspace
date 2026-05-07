import { AsyncPipe } from '@angular/common';
import { Component, EventEmitter, inject, OnInit, Output, Signal } from '@angular/core';
import { ConnectFileOrFolderItem, FILE_TYPE, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import {
  ConnectFileVersion,
  SelectableFileVersion,
  FileTreeNode,
  MODEL_3D_ACCEPTED_FILE_EXTENSIONS,
  ProcessedStatusCode,
  VersionTreeNode,
  Model3D,
} from '@hcworkspace/livecount/models/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DxTemplateModule, DxTooltipModule, DxTreeViewModule } from 'devextreme-angular';
import { Subject, combineLatest, forkJoin, merge, Observable, of } from 'rxjs';
import { map, scan, shareReplay, startWith, switchMap, withLatestFrom } from 'rxjs/operators';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import {
  excludeFilesAndEmptyFoldersAndSortByName,
  mapToConnectFileOrFolderItems,
} from '@hcworkspace/shared/platform/project-files/util';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { ModelsFacade, ModelsService } from '@hcworkspace/livecount/models/data-access';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { featureScopeName } from '../../../transloco.scope';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { RouterModule } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-model-file-version-selector',
  templateUrl: './model-file-version-selector.component.html',
  styleUrls: ['./model-file-version-selector.component.scss'],
  standalone: true,
  imports: [
    AsyncPipe,
    SharedPlatformProjectFilesFeatureModule,
    SharedUserInterfaceMepInfographicModule,
    DxTreeViewModule,
    DxTemplateModule,
    DxTooltipModule,
    SharedUserInterfaceMepSpinnerModule,
    TranslocoDirective,
    RouterModule,
  ],
})
export class ModelFileVersionSelectorComponent implements OnInit {
  @Output() modelFileVersionSelected = new EventEmitter<{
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

  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly projectsApi = inject(ProjectsApi);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly customerApi = inject(CustomerApi);
  private readonly modelsService = inject(ModelsService);
  private readonly translocoService = inject(TranslocoService);
  private readonly modelsFacade = inject(ModelsFacade);

  private readonly isVersioningEnabled = this.featureFlagsApi.getFlagStatus('LC_3DQTO_ModelVersions');

  private readonly modelSelectionDisabledFileTooltip = this.translocoService.translate(
    `${featureScopeName}.modelSelectionDisabledFileTooltip`
  );

  private readonly loadedModels = toSignal(this.modelsFacade.models$);

  /** Tracks which folder the user clicked in the left folder tree. */
  readonly activeFolderId$ = new Subject<string>();

  readonly documentManagerRouteLink = `/${ROUTE_PATHS.ATTACHMENTS}`;

  readonly rootFolderId$ = this.projectsApi.selectedProject$.pipe(map((project) => project.rootId));

  ngOnInit() {
    this.projectsApi.getFilesAndFolders();
  }

  /** Filters project files/folders to 3D model extensions, adds root folder, and sorts. Shared by modelFiles$ and modelFolders$. */
  private readonly modelsFilesOrFolders$ = combineLatest([
    this.projectsApi.filesAndFolders$,
    this.projectsApi.selectedProject$,
  ]).pipe(
    map(([filesAndFolders, selectedProject]) => {
      let fileOrFolderItems: ConnectFileOrFolderItem[] = mapToConnectFileOrFolderItems(filesAndFolders, undefined, []);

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

      fileOrFolderItems = fileOrFolderItems.filter((item) => {
        if (item.type === FOLDER_TYPE) {
          return true; // Keep all folders for now, even if they are empty, as users might want to select a model from a subfolder. We will handle disabling selection of empty folders in the UI.
        }

        const extensionOfFile = item.name.split('.').pop().toLowerCase();
        return MODEL_3D_ACCEPTED_FILE_EXTENSIONS.includes(extensionOfFile);
      });

      return excludeFilesAndEmptyFoldersAndSortByName(fileOrFolderItems);
    }),
    shareReplay(1)
  );

  readonly modelFiles$ = this.modelsFilesOrFolders$.pipe(
    map((items) => items.filter((item) => item.type === FILE_TYPE))
  );

  readonly modelFolders$ = this.modelsFilesOrFolders$.pipe(
    map((items) => items.filter((item) => item.type === FOLDER_TYPE))
  );

  /** Cache of folder tree nodes keyed by folder ID — prevents re-fetching when revisiting a folder. */
  private readonly folderTreeNodesCache = new Map<
    string,
    Observable<{ nodes: (FileTreeNode | VersionTreeNode)[]; loading: boolean }>
  >();

  /**
   * Emits { nodes, loading } for the active folder.
   *
   * - On folder click: fires parallel HTTP calls per file (versions + processing status).
   * - `merge` + `scan` accumulates results progressively — UI updates as each file resolves.
   * - `fileOrder` preserves the original sorted order regardless of HTTP response timing.
   * - Per-folder results are cached in `folderTreeNodesCache` to avoid re-fetching.
   */
  private readonly filesVersionsTreeState$ = this.activeFolderId$.pipe(
    withLatestFrom(this.modelFiles$),
    switchMap(([activeFolderId, modelFiles]) => {
      const cached = this.folderTreeNodesCache.get(activeFolderId);
      if (cached) {
        return cached;
      }

      const filesInActiveFolder = modelFiles.filter((file) => file.parentId === activeFolderId);

      if (filesInActiveFolder.length === 0) {
        const empty$ = of({ nodes: [] as (FileTreeNode | VersionTreeNode)[], loading: false });
        this.folderTreeNodesCache.set(activeFolderId, empty$);
        return empty$;
      }

      const fileOrder = filesInActiveFolder.map((file) => file.id);

      const state$ = merge(...filesInActiveFolder.map((file) => this.buildFileTreeNodes(file))).pipe(
        scan((acc, { fileId, nodes }) => {
          acc.set(fileId, nodes);
          return new Map(acc);
        }, new Map<string, (FileTreeNode | VersionTreeNode)[]>()),
        map((nodeMap) => {
          const nodes = fileOrder.flatMap((id) => nodeMap.get(id) ?? []);
          return { nodes, loading: nodes.length === 0 };
        }),
        startWith({ nodes: [] as (FileTreeNode | VersionTreeNode)[], loading: true }),
        shareReplay(1)
      );

      this.folderTreeNodesCache.set(activeFolderId, state$);
      return state$;
    }),
    shareReplay(1)
  );

  /** Fetches versions and processing status for a single file, then maps to tree nodes. */
  private buildFileTreeNodes(
    file: ConnectFileOrFolderItem
  ): Observable<{ fileId: string; nodes: (FileTreeNode | VersionTreeNode)[] }> {
    const versions$: Observable<ConnectFileVersion[]> = this.isVersioningEnabled()
      ? this.modelsService.getFileVersions(file.id)
      : of([{ id: file.id, versionId: file.versionId ?? file.id, name: file.name, revision: file.revision }]);

    return versions$.pipe(
      switchMap((versions) =>
        forkJoin(
          versions.map((version) =>
            this.modelsService.getFileProcessingStatus(file.id, version.versionId, 'trb').pipe(
              map((status) => {
                const shouldDisable = status.status !== ProcessedStatusCode;
                return {
                  ...version,
                  disabled: shouldDisable,
                  disableInfo: shouldDisable ? this.modelSelectionDisabledFileTooltip : '',
                } as SelectableFileVersion;
              })
            )
          )
        )
      ),
      map((versions) => ({
        fileId: file.id,
        nodes: this.mapToTreeNodes(file, versions),
      }))
    );
  }

  /** Maps resolved versions to DevExtreme-compatible tree nodes (parent+children or single leaf). */
  private mapToTreeNodes(
    file: ConnectFileOrFolderItem,
    versions: SelectableFileVersion[]
  ): (FileTreeNode | VersionTreeNode)[] {

    const addedFiles = (this.loadedModels() || []).filter((model) => model.activeVersion.connectFileId === file.id);

    if (versions.length > 1) {
      return [
        {
          id: `${file.id}-parent`,
          description: file.name,
          items: versions.map((version) => ({
            id: version.versionId,
            description: `${version.name} v${version.revision}`,
            // Raw version name for model versioning; description has the "v{revision}" suffix for display
            versionName: version.name,
            fileId: file.id,
            isAdded: addedFiles.some((model) => model.activeVersion.connectVersionId === version.versionId),
            isDisabled: version.disabled,
            disableInfo: version.disableInfo,
          })),
        } as FileTreeNode,
      ];
    }

    const version = versions[0];
    return [
      {
        id: version.versionId,
        description: version.name,
        // Same as description for single-version files (no revision suffix needed)
        versionName: version.name,
        fileId: file.id,
        isAdded: addedFiles?.length > 0,
        isDisabled: version.disabled,
        disableInfo: version.disableInfo,
      } as VersionTreeNode,
    ];
  }

  /** Tree nodes for the active folder — drives the dx-tree-view [items] binding. */
  readonly filesVersionsTreeNodes$ = this.filesVersionsTreeState$.pipe(map((state) => state.nodes));

  /** True until at least one file's tree nodes have resolved for the active folder. */
  readonly isLoadingTreeNodes$ = this.filesVersionsTreeState$.pipe(map((state) => state.loading));

  /** Called by the left folder tree when the user clicks a folder — updates the active folder. */
  activateFolder(folderId: string): void {
    this.activeFolderId$.next(folderId);
  }

  onFileVersionSelected(node: VersionTreeNode): void {
    const filePromise = this.modelsService.loadConnectFileThumbnail(node.fileId, node.id).then((blob) => ({
      blob,
      fileName: node.versionName,
      connectFileId: node.fileId,
      versionId: node.id,
    }));

    this.modelFileVersionSelected.emit({
      allFilesPromises: [filePromise],
      selectedEstimateId: this.estimatesApi.selectedEstimateId(),
      selectedProjectId: this.projectsApi.selectedProject().id,
      selectedCustomerId: this.customerApi.selectedCustomerId(),
    });
  }
}
