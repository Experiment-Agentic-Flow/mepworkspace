import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { ConnectFileOrFolderItem, FILE_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-project-files-selector',
  templateUrl: './project-files-selector.component.html',
  styleUrls: ['./project-files-selector.component.scss'],
})
export class ProjectFilesSelectorComponent implements OnInit, OnChanges, OnDestroy {
  @Input() filesOrFolders: ConnectFileOrFolderItem[];
  @Input() rootFolderId: string;
  @Input() fileName: string;
  @Input() documentManagerRouteLink: string;
  @Input() showCheckboxes: boolean = true;
  @Input() multiSelectionEnabled: boolean = true;
  @Output() selectionChanged = new EventEmitter<ConnectFileOrFolderItem[]>();

  readonly filesOrFolders$ = new BehaviorSubject<ConnectFileOrFolderItem[]>([]);
  readonly selectedFileIds$ = new BehaviorSubject<string[]>([]);
  readonly activeFolderId$ = new BehaviorSubject<string>('');

  readonly projectIsEmpty$ = this.filesOrFolders$.pipe(
    map((filesOrFolders) => {
      return filesOrFolders.length < 1;
    })
  );

  readonly activeFiles$ = combineLatest([this.filesOrFolders$, this.activeFolderId$, this.selectedFileIds$]).pipe(
    map(([filesOrFolders, activeFolderId, selectedFileIds]) => {
      return filesOrFolders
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

  private readonly unsubscribe$ = new Subject<void>();

  ngOnInit() {
    combineLatest([this.filesOrFolders$, this.selectedFileIds$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([filesOrFolders, selectedFileIds]) => {
        const selectedFilesOrFolders = filesOrFolders.filter((fileOrFolder) =>
          selectedFileIds.includes(fileOrFolder.id)
        );
        this.selectionChanged.emit(selectedFilesOrFolders);
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.filesOrFolders) {
      this.filesOrFolders$.next(changes.filesOrFolders.currentValue);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  activateFolder(folderId: string) {
    this.activeFolderId$.next(folderId);
  }

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
    // When the folder selection is changed the active files should be the ones of the selection changed folder
    this.activateFolder(folder.id);

    this.filesOrFolders$.pipe(take(1)).subscribe((filesOrFolders) => {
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

  toggleAllActiveFilesSelection() {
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

  fileSelectionChanged(file: ConnectFileOrFolderItem) {
    file.selected = !file.selected;

    const shouldBeSelected = file.selected;
    if (shouldBeSelected) {
      let selectedFileIds = this.multiSelectionEnabled ? [...this.selectedFileIds$.value, file.id] : [file.id];
      this.selectedFileIds$.next(selectedFileIds);
    } else {
      this.selectedFileIds$.next(this.selectedFileIds$.value.filter((selectedFileId) => selectedFileId !== file.id));
    }
  }
}
