import { TestBed } from '@angular/core/testing';
import { ConnectFileOrFolderItem, FILE_TYPE, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { FSObject } from 'trimble-connect-sdk';
import { StateService } from '../application-services/state.service';
import { FoldersTreeViewService } from './folders-tree-view.service';

describe('FoldersTreeViewService', () => {
  let stateService: StateService;
  let service: FoldersTreeViewService;

  const project_root_Id = 'project_root_Id';

  beforeEach(() => {
    stateService = MockService(StateService, {
      selectedEstimate$: of({ id: 'selected_estimate_Id', name: 'selected_estimate' } as Estimate),
      selectedProject$: of({
        id: 'selected_project_Id',
        name: 'selected_project_name',
        rootId: project_root_Id,
      } as ProjectResponse),
      filesAndFolders$: EMPTY,
      getFilesAndFolders: () => {},
    });
    spyOnAllFunctions(stateService);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should be created', () => {
    const service: FoldersTreeViewService = TestBed.inject(FoldersTreeViewService);
    expect(service).toBeTruthy();
  });

  describe('drawingsFilesOrFolders$', () => {
    it('should not include folders which do not contain files', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      service = TestBed.inject(FoldersTreeViewService);

      service.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
          {
            id: 'File_2_Id',
            name: 'File_2.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: undefined, // should discard root project id
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should not include files with unsupported extension', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.jpg', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.tiff', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_4_Id', nm: 'File_4.tif', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_5_Id', nm: 'File_5.png', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_6_Id', nm: 'File_6.jpg', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
        { id: 'File_7_Id', nm: 'File_7.svg', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      service = TestBed.inject(FoldersTreeViewService);

      service.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
          {
            id: 'File_3_Id',
            name: 'File_3.tiff',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
          {
            id: 'File_4_Id',
            name: 'File_4.tif',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
          {
            id: 'File_5_Id',
            name: 'File_5.png',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: undefined, // should discard root project id
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should have folders and files sorted ascending by name', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_11_Id', nm: 'File_11.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
      ] as FSObject[]);

      service = TestBed.inject(FoldersTreeViewService);

      service.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
          {
            id: 'File_2_Id',
            name: 'File_2.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
          {
            id: 'File_3_Id',
            name: 'File_3.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
          {
            id: 'File_11_Id',
            name: 'File_11.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: undefined, // should discard root project id
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-closed.svg',
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });
  });

  describe('filterFoldersWithoutDrawings', () => {
    it('should not include folders which do not contain files', () => {
      const allFoldersAndFiles = <ConnectFileOrFolderItem[]>[
        {
          id: 'File_1_Id',
          name: 'File_1.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_2_Id',
          name: 'File_2.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'Folder_1_Id',
          name: 'Folder_1',
          parentId: undefined,
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'Folder_2_Id',
          name: 'Folder_2',
          parentId: 'Folder_1_Id',
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'Folder_3_Id',
          name: 'Folder_3',
          parentId: undefined,
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ];
      service = TestBed.inject(FoldersTreeViewService);

      const drawingsFilesOrFolders = service.filterFoldersWithoutDrawings(allFoldersAndFiles);

      expect(drawingsFilesOrFolders).toEqual(<ConnectFileOrFolderItem[]>[
        {
          id: 'File_1_Id',
          name: 'File_1.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_2_Id',
          name: 'File_2.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'Folder_1_Id',
          name: 'Folder_1',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ]);
    });

    it('should have folders and files sorted ascending by name', () => {
      const allFilesOrFolders = <ConnectFileOrFolderItem[]>[
        {
          id: 'Folder_2_Id',
          name: 'Folder_2',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'Folder_1_Id',
          name: 'Folder_1',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_11_Id',
          name: 'File_11.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_1_Id',
          name: 'File_1.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_2_Id',
          name: 'File_2.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_3_Id',
          name: 'File_3.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ];

      service = TestBed.inject(FoldersTreeViewService);

      const drawingsFilesOrFolders = service.filterFoldersWithoutDrawings(allFilesOrFolders);
      expect(drawingsFilesOrFolders).toEqual(<ConnectFileOrFolderItem[]>[
        {
          id: 'File_1_Id',
          name: 'File_1.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_2_Id',
          name: 'File_2.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_3_Id',
          name: 'File_3.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_11_Id',
          name: 'File_11.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'Folder_1_Id',
          name: 'Folder_1',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ]);
    });

    it('should not sort files and folders', () => {
      const allFilesOrFolders = <ConnectFileOrFolderItem[]>[
        {
          id: 'Folder_2_Id',
          name: 'Folder_2',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'Folder_1_Id',
          name: 'Folder_1',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_11_Id',
          name: 'File_11.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_1_Id',
          name: 'File_1.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_2_Id',
          name: 'File_2.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_3_Id',
          name: 'File_3.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ];

      service = TestBed.inject(FoldersTreeViewService);

      const drawingsFilesOrFolders = service.filterFoldersWithoutDrawings(allFilesOrFolders);
      expect(drawingsFilesOrFolders).toEqual(<ConnectFileOrFolderItem[]>[
        {
          id: 'File_1_Id',
          name: 'File_1.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_2_Id',
          name: 'File_2.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_3_Id',
          name: 'File_3.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'File_11_Id',
          name: 'File_11.pdf',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
        {
          id: 'Folder_1_Id',
          name: 'Folder_1',
          parentId: undefined, // should discard root project id
          type: FOLDER_TYPE,
          selected: false,
          icon: './assets/shared/images/folder-closed.svg',
        },
      ]);
    });
  });

  describe('isFileOrFolderInFolderOrNestedFolder', () => {
    beforeEach(() => {
      service = TestBed.inject(FoldersTreeViewService);
    });

    it('is in folder - should return true', () => {
      const fileToVerify = <ConnectFileOrFolderItem>{ id: 'file-id-3', parentId: 'folder-id-3' };
      const folderId = 'folder-id-3';
      const fileOrFolderItems = <ConnectFileOrFolderItem[]>[
        { id: 'file-id-3', parentId: 'folder-id-3' },
        { id: 'folder-id-3' },
      ];

      const result = FoldersTreeViewService.isFileOrFolderInFolderOrNestedFolder(
        fileToVerify,
        folderId,
        fileOrFolderItems
      );

      expect(result).toBe(true);
    });

    it('is in nested folder - should return true', () => {
      const fileToVerify = <ConnectFileOrFolderItem>{ id: 'file-id-3', parentId: 'folder-id-3' };
      const folderId = 'folder-id-2';
      const fileOrFolderItems = <ConnectFileOrFolderItem[]>[
        { id: 'file-id-3', parentId: 'folder-id-3' },
        { id: 'folder-id-3', parentId: 'folder-id-2' },
        { id: 'folder-id-2' },
      ];

      const result = FoldersTreeViewService.isFileOrFolderInFolderOrNestedFolder(
        fileToVerify,
        folderId,
        fileOrFolderItems
      );

      expect(result).toBe(true);
    });

    it('is not in folder - should return false', () => {
      const fileToVerify = <ConnectFileOrFolderItem>{ id: 'file-id-3', parentId: 'folder-id-3' };
      const folderId = 'folder-id-2';
      const fileOrFolderItems = <ConnectFileOrFolderItem[]>[
        { id: 'file-id-3', parentId: 'folder-id-3' },
        { id: 'folder-id-3', parentId: 'folder-id-4' },
        { id: 'folder-id-2' },
        { id: 'folder-id-4' },
      ];

      const result = FoldersTreeViewService.isFileOrFolderInFolderOrNestedFolder(
        fileToVerify,
        folderId,
        fileOrFolderItems
      );

      expect(result).toBe(false);
    });
  });

  describe('isFileOrFolderInFolder', () => {
    beforeEach(() => {
      service = TestBed.inject(FoldersTreeViewService);
    });

    it('is in folder - should return true', () => {
      const fileToVerify = <ConnectFileOrFolderItem>{ id: 'file-id-3', parentId: 'folder-id-3' };
      const folderId = 'folder-id-3';

      const result = FoldersTreeViewService.isFileOrFolderInFolder(fileToVerify, folderId);

      expect(result).toBe(true);
    });

    it('is not in folder - should return false', () => {
      const fileToVerify = <ConnectFileOrFolderItem>{ id: 'file-id-3', parentId: 'folder-id-3' };
      const folderId = 'folder-id-2';

      const result = FoldersTreeViewService.isFileOrFolderInFolder(fileToVerify, folderId);

      expect(result).toBe(false);
    });
  });
});
