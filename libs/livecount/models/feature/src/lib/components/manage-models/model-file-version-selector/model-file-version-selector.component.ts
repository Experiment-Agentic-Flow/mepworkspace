import { AsyncPipe } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FILE_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { ConnectFileVersion } from '@hcworkspace/shared/platform/projects/model';
import { FileTreeNode, FileWithVersions, NodeType } from '@hcworkspace/livecount/models/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxTemplateModule, DxTooltipModule, DxTreeViewModule } from 'devextreme-angular';
import { BehaviorSubject, combineLatest, forkJoin, Observable, of } from 'rxjs';
import { map, startWith, switchMap } from 'rxjs/operators';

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
    TranslocoDirective,
    RouterModule,
  ],
})
export class ModelFileVersionSelectorComponent implements OnChanges {
  @Input() filesOrFolders: FileWithVersions[] = []; // all files + folders for the project
  @Input() rootFolderId: string; // root folder id to seed folder navigation
  @Input() documentManagerRouteLink: string; // route link for "Document Manager" in empty state
  // Emits when user selects a file (latest versionId) or a specific version (selected versionId)
  @Output() fileVersionSelected = new EventEmitter<{ file: FileWithVersions; versionId: string }>();

  /** Reactive wrapper around the filesOrFolders input — updated in ngOnChanges. */
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  readonly isVersioningEnabled = this.featureFlagsApi.getFlagStatus('LC_3DQTO_ModelVersions');
  readonly filesOrFolders$ = new BehaviorSubject<FileWithVersions[]>([]);
  /** Tracks which folder the user clicked in the left folder tree (empty string = root). */
  readonly activeFolderId$ = new BehaviorSubject<string>('');
  /** Empty — checkboxes are hidden via CSS; kept to satisfy the folder tree input contract. */
  readonly selectedFileIds: string[] = [];

  /** True when there are no files at all — drives the empty-state infographic. */
  readonly projectIsEmpty$: Observable<boolean> = this.filesOrFolders$.pipe(
    map((filesOrFolders) => !filesOrFolders.some((item) => item.type === FILE_TYPE))
  );

  /**
   * Files (not folders) whose parentId matches the currently active folder.
   * Re-emits whenever the user navigates to a different folder or the file list updates.
   */
  readonly activeFiles$: Observable<FileWithVersions[]> = combineLatest([
    this.filesOrFolders$,
    this.activeFolderId$,
  ]).pipe(
    map(([filesOrFolders, activeFolderId]) =>
      filesOrFolders.filter((item) => item.parentId === activeFolderId && item.type === FILE_TYPE)
    )
  );

  /**
   * DX tree node array for the current folder.
   * Triggers versionsLoaded$ only for files in the currently active folder.
   * shareReplay(1) on each file's versionsLoaded$ ensures the API call fires once per file;
   * re-selecting the same folder replays the cached result with no new network requests.
   * Emits immediately with unversioned nodes via startWith(), then updates once all resolve.
   */
  readonly treeItems$: Observable<FileTreeNode[]> = this.activeFiles$.pipe(
    switchMap((files) => {
      if (!files.length || !this.isVersioningEnabled()) return of(this.buildTreeNodes(files));
      const immediateNodes = this.buildTreeNodes(files);
      return forkJoin(files.map((file) => file.versionsLoaded$ ?? of(file))).pipe(
        map((versionedFiles) => this.buildTreeNodes(versionedFiles)),
        startWith(immediateNodes)
      );
    })
  );

  /**
   * Pushes updated file list into filesOrFolders$ whenever Angular detects a new input value.
   * This bridges the @Input() world into the reactive BehaviorSubject world.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['filesOrFolders']) {
      const incoming: FileWithVersions[] = changes['filesOrFolders'].currentValue ?? [];
      this.filesOrFolders$.next(incoming);
    }
  }

  /** Called by the left folder tree when the user clicks a folder — updates the active folder. */
  activateFolder(folderId: string): void {
    this.activeFolderId$.next(folderId);
  }

  /** Called from the HTML template when user selects a version radio button under a file-parent. */
  onVersionSelected(file: FileWithVersions, version: ConnectFileVersion): void {
    this.fileVersionSelected.emit({ file, versionId: version.versionId });
  }

  /** Called from the HTML template when user selects a file-leaf radio button (single-version file). */
  onModelSelected(file: FileWithVersions): void {
    this.fileVersionSelected.emit({ file, versionId: file.versionId });
  }

  /**
   * Converts a flat ModelFileItem array into FileTreeNode objects for the DX tree.
   * - Files with versions → nodeType 'file-parent', with child version nodes in items[]
   * - Files without versions → nodeType 'file-leaf', no children
   * - Version ids are prefixed with fileId to prevent DX E1040 duplicate-id errors
   *   (Trimble Connect versionId can equal the file id in some cases)
   */
  private buildTreeNodes(files: FileWithVersions[]): FileTreeNode[] {
    return files.map((file) => ({
      id: file.id,
      text: file.name,
      nodeType: (this.isVersioningEnabled() && file.versions?.length ? 'file-parent' : 'file-leaf') as NodeType,
      file,
      items: this.isVersioningEnabled()
        ? file.versions?.map((v) => ({
            id: `${file.id}_${v.versionId}`,
            text: v.name,
            nodeType: 'version' as NodeType,
            parentFile: file,
            version: v,
          }))
        : undefined,
    }));
  }
}
