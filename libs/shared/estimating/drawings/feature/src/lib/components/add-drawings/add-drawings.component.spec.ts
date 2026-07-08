import { AsyncPipe } from '@angular/common';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import {
  ConnectFileOrFolderItem,
  Drawing,
  FILE_TYPE,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { NO_ACCESS, Project } from '@hcworkspace/shared/platform/projects/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoDirective, TranslocoTestingModule } from '@jsverse/transloco';
import { DxScrollViewModule } from 'devextreme-angular';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { FSObject } from 'trimble-connect-sdk';
import { AddDrawingsAutoRenameCheckboxComponent } from '../add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component';
import { DrawingFileUploaderComponent } from '../drawing-file-uploader/drawing-file-uploader.component';
import { AddDrawingsComponent } from './add-drawings.component';

describe('AddDrawingsComponent', () => {
  let component: AddDrawingsComponent;
  let fixture: ComponentFixture<AddDrawingsComponent>;
  let estimatesApi: EstimatesApi;
  let drawingsFacade: DrawingsFacade;
  let textSearchApiService: TextSearchApiService;
  let projectFilesFacade: ProjectFilesFacade;
  let projectsApi: ProjectsApi;
  let mockDrawings: Drawing[];
  const project_root_Id = 'project_root_Id';

  beforeEach(async () => {
    const configFactory: () => {
      documentManagerRouteLink: string;
      isNoDrawingRequired$: any;
    } = () => ({
      documentManagerRouteLink: '/document-manager',
      isNoDrawingRequired$: of(false),
    });

    mockDrawings = [];

    drawingsFacade = MockService(DrawingsFacade, {
      allActiveAndInactiveDrawings$: of(mockDrawings),
      isAutoRenameEnabled: signal(true),
      runTitleBlockExtraction: signal(false),
    });
    spyOnAllFunctions(drawingsFacade);

    textSearchApiService = MockService(TextSearchApiService, {
      isTextSearchEnabled: signal(false),
    });

    projectFilesFacade = MockService(ProjectFilesFacade, {});
    spyOnAllFunctions(projectFilesFacade);
    (projectFilesFacade.downloadConnectFile as jest.Mock).mockReturnValue(Promise.resolve({} as Blob));

    projectsApi = MockService(ProjectsApi, {
      get permissionDeniedProjectsIds$() {
        return of([]);
      },
      selectedProject$: of({
        id: 'selected_project_Id',
        name: 'selected_project_name',
        rootId: project_root_Id,
      } as Project),
      filesAndFolders$: EMPTY,
      getFilesAndFolders: () => {},
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: of({ id: 'selected_estimate_Id', name: 'selected_estimate' } as Estimate),
    });

    jest.spyOn(console, 'log').mockImplementation();

    await TestBed.configureTestingModule({
      imports: [
        AddDrawingsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: TextSearchApiService, useValue: textSearchApiService },
        { provide: ProjectFilesFacade, useValue: projectFilesFacade },
        { provide: ProjectsApi, useValue: projectsApi },
        {
          provide: SHARED_ESTIMATING_DRAWINGS_CONFIG,
          useFactory: () => configFactory(),
        },
        { provide: EstimatesApi, useValue: estimatesApi },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(AddDrawingsComponent, {
        set: {
          imports: [
            MockComponent(AddDrawingsAutoRenameCheckboxComponent),
            AsyncPipe,
            MockComponent(DrawingFileUploaderComponent),
            MockModule(DxScrollViewModule),
            MockModule(SharedPlatformProjectFilesFeatureModule),
            MockModule(SharedUserInterfaceToggleButtonModule),
            TranslocoDirective,
          ],
        },
      })
      .compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddDrawingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.close, 'emit').mockImplementation();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set file name with translation string of drawing name', () => {
      createComponent();

      expect(component.fileName).toBe('drawingsFeature.newDrawingList.drawingName');
    });
  });

  describe('auto-rename checkbox visibility', () => {
    describe('Add Drawings tab', () => {
      it('should display auto-rename checkbox when drawing extraction is enabled', () => {
        jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(true));
        createComponent();
        component.activeTabId = component.addFromFileTabId;
        fixture.detectChanges();

        const checkbox = fixture.debugElement.query(By.css('#addDrawingsAutoRenameCheckbox'));

        expect(checkbox).toBeTruthy();
      });

      it('should not display auto-rename checkbox when drawing extraction is disabled', () => {
        jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(false));
        createComponent();
        component.activeTabId = component.addFromFileTabId;
        fixture.detectChanges();

        const checkbox = fixture.debugElement.query(By.css('#addDrawingsAutoRenameCheckbox'));

        expect(checkbox).toBeFalsy();
      });
    });

    describe('Upload Drawings tab', () => {
      it('should display auto-rename checkbox when drawing extraction is enabled', () => {
        jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(true));
        createComponent();
        component.activeTabId = component.uploadTabId;
        fixture.detectChanges();

        const checkbox = fixture.debugElement.query(By.css('#uploadDrawingsAutoRenameCheckbox'));

        expect(checkbox).toBeTruthy();
      });

      it('should not display auto-rename checkbox when drawing extraction is disabled', () => {
        jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(false));
        createComponent();
        component.activeTabId = component.uploadTabId;
        fixture.detectChanges();

        const checkbox = fixture.debugElement.query(By.css('#uploadDrawingsAutoRenameCheckbox'));

        expect(checkbox).toBeFalsy();
      });
    });
  });

  it('selectedEstimateName should be set', () => {
    estimatesApi.selectedEstimate$ = of({ name: 'AddDrawingEstimate' } as Estimate);
    createComponent();
    expect(component.selectedEstimateName).toEqual('AddDrawingEstimate');
  });

  it('selectedProjectName should set the root folder id to be undefined', () => {
    projectsApi.selectedProject$ = of(undefined);
    createComponent();
    expect(component.rootFolderId).toBeUndefined();
  });

  it('documentManagerRouteLink should be set', () => {
    createComponent();
    expect(component.documentManagerRouteLink).toEqual('/document-manager');
  });

  describe('drawingsFilesOrFolders$', () => {
    it('should not include folders which do not contain files', (done) => {
      projectsApi.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_2_Id',
            name: 'File_2.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should not filter out already added files if hideAddedDrawings is false', (done) => {
      projectsApi.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      drawingsFacade.allActiveAndInactiveDrawings$ = of([
        {
          id: 'drawing-1',
          name: 'drawing-1',
          connectFileId: 'File_1_Id',
        },
        {
          id: 'drawing-2',
          name: 'drawing-2',
          connectFileId: 'File_2_Id',
        },
      ] as Drawing[]);

      createComponent();

      component.hideAddedDrawings$.next(false);

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: true,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_2_Id',
            name: 'File_2.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: true,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_3_Id',
            name: 'File_3.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should filter out already added files if hideAddedDrawings is true', (done) => {
      projectsApi.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      drawingsFacade.allActiveAndInactiveDrawings$ = of([
        {
          id: 'drawing-1',
          name: 'drawing-1',
          connectFileId: 'File_1_Id',
        },
        {
          id: 'drawing-2',
          name: 'drawing-2',
          connectFileId: 'File_2_Id',
        },
      ] as Drawing[]);

      createComponent();

      component.hideAddedDrawings$.next(true);

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_3_Id',
            name: 'File_3.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should filter out folders if all files from the folder are added when hideAddedDrawings is true', (done) => {
      projectsApi.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      drawingsFacade.allActiveAndInactiveDrawings$ = of([
        {
          id: 'drawing-1',
          name: 'drawing-1',
          connectFileId: 'File_1_Id',
        },
        {
          id: 'drawing-2',
          name: 'drawing-2',
          connectFileId: 'File_2_Id',
        },
        {
          id: 'drawing-3',
          name: 'drawing-3',
          connectFileId: 'File_3_Id',
        },
      ] as Drawing[]);

      createComponent();

      component.hideAddedDrawings$.next(true);

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([]);
        done();
      });
    });

    it('should not include files with unsupported extension', (done) => {
      projectsApi.filesAndFolders$ = of([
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

      createComponent();

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_3_Id',
            name: 'File_3.tiff',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_4_Id',
            name: 'File_4.tif',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_5_Id',
            name: 'File_5.png',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should have folders and files sorted ascending by name', (done) => {
      projectsApi.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_2_Id', nm: 'File_2.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_11_Id', nm: 'File_11.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_1_Id', nm: 'File_1.pdf', pid: 'Folder_1_Id', tp: FILE_TYPE },
      ] as FSObject[]);

      createComponent();

      component.drawingsFilesOrFolders$.pipe(take(1)).subscribe((drawingsFilesOrFolders) => {
        expect(drawingsFilesOrFolders).toEqual([
          {
            id: 'File_1_Id',
            name: 'File_1.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_2_Id',
            name: 'File_2.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_3_Id',
            name: 'File_3.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'File_11_Id',
            name: 'File_11.pdf',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          },
          {
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          },
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });
  });

  describe('onFileSelectionChanged', () => {
    it(`should select if not already selected`, (done) => {
      createComponent();
      component.onFileSelectionChanged([
        {
          id: 'File_1_Id',
          name: 'File_1.png',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
        } as ConnectFileOrFolderItem,
      ]);

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id']);
        done();
      });
    });

    it(`should deselect if already selected`, (done) => {
      createComponent();
      component.onFileSelectionChanged([
        {
          id: 'File_1_Id',
          name: 'File_1.png',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
        } as ConnectFileOrFolderItem,
      ]);

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id']);
        done();
      });
    });
  });

  describe('cancelAddDrawingsModal', () => {
    it('should close the Add Drawings modal', () => {
      createComponent();
      component.cancelAddDrawingsModal();

      expect(component.activeTabId).toEqual(component.addFromFileTabId);
      expect(component.close.emit).toHaveBeenCalled();
    });
  });

  describe('onTabChange', () => {
    it('should change the tab', () => {
      createComponent();

      component.activeTabId = 'tab1';
      const event = { detail: 'tab2' };

      component.onTabChange(event);

      expect(component.activeTabId).toEqual('tab2');
    });
  });

  describe('onToggleHideAddedDrawings', () => {
    it('should change hideAddedDrawings$ value', (done) => {
      createComponent();

      component.onToggleHideAddedDrawings({ value: true });

      component.hideAddedDrawings$.pipe(take(1)).subscribe((hideAddedDrawings) => {
        expect(hideAddedDrawings).toBeTrue();
        done();
      });
    });
  });

  describe('addDrawings()', () => {
    it('should download file from Trimble Connect and upload it to S3', fakeAsync(() => {
      const filesAndFolders: FSObject[] = [
        {
          id: 'folder_root_Id',
          nm: 'folder_root_name',
          pid: project_root_Id,
          tp: FOLDER_TYPE,
        },
        {
          id: 'folder_Id',
          nm: 'folder_name',
          pid: 'folder_root_Id',
          tp: FOLDER_TYPE,
        },
        {
          id: 'sub_folder_Id',
          nm: 'sub_folder_name',
          pid: 'folder_Id',
          tp: FOLDER_TYPE,
        },
        {
          id: 'file_Id_1',
          nm: 'file_name_1.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_2',
          nm: 'file_name_2.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_3',
          nm: 'file_name_3.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
      ];
      jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(true));

      projectsApi.filesAndFolders$ = of(filesAndFolders);

      createComponent();

      component.onFileSelectionChanged([
        { id: 'file_Id_1', name: 'file_name_1', type: FILE_TYPE, selected: true } as ConnectFileOrFolderItem,
        { id: 'file_Id_2', name: 'file_name_2', type: FILE_TYPE, selected: true } as ConnectFileOrFolderItem,
        { id: 'file_Id_3', name: 'file_name_3', type: FILE_TYPE, selected: true } as ConnectFileOrFolderItem,
      ]);
      component.addDrawings();

      expect(component.close.emit).toHaveBeenCalledTimes(1);

      let selectedFileIds = [];
      component.selectedFileIds$.pipe(take(1)).subscribe((selFileIds) => {
        selectedFileIds = selFileIds;
      });

      flush();

      expect(selectedFileIds).toEqual(['file_Id_1', 'file_Id_2', 'file_Id_3']);

      expect(projectFilesFacade.downloadConnectFile).toHaveBeenCalledTimes(3);
      expect(projectFilesFacade.downloadConnectFile).toHaveBeenCalledWith('file_Id_1');
      expect(projectFilesFacade.downloadConnectFile).toHaveBeenCalledWith('file_Id_2');
      expect(projectFilesFacade.downloadConnectFile).toHaveBeenCalledWith('file_Id_3');

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledExactlyOnceWith(
        [
          { blob: {} as Blob, fileName: 'file_name_1.pdf', connectFileId: 'file_Id_1' },
          { blob: {} as Blob, fileName: 'file_name_2.pdf', connectFileId: 'file_Id_2' },
          { blob: {} as Blob, fileName: 'file_name_3.pdf', connectFileId: 'file_Id_3' },
        ],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: true,
          autoRenamePrefix: '',
          autoRenameSuffix: '',
          storeFileTextData: false,
        }
      );
      expect(console.log).not.toHaveBeenCalled();
    }));

    it('should not upload files to S3 if fails download of files from Trimble Connect', fakeAsync(() => {
      (projectFilesFacade.downloadConnectFile as jest.Mock).mockReturnValue(Promise.reject('error'));

      const filesAndFolders: FSObject[] = [
        {
          id: 'folder_root_Id',
          nm: 'folder_root_name',
          pid: project_root_Id,
          tp: FOLDER_TYPE,
        },
        {
          id: 'folder_Id',
          nm: 'folder_name',
          pid: 'folder_root_Id',
          tp: FOLDER_TYPE,
        },
        {
          id: 'sub_folder_Id',
          nm: 'sub_folder_name',
          pid: 'folder_Id',
          tp: FOLDER_TYPE,
        },
        {
          id: 'file_Id_1',
          nm: 'file_name_1.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_2',
          nm: 'file_name_2.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
        {
          id: 'file_Id_3',
          nm: 'file_name_3.pdf',
          pid: 'sub_folder_Id',
          tp: FILE_TYPE,
        },
      ];

      projectsApi.filesAndFolders$ = of(filesAndFolders);

      createComponent();

      component.onFileSelectionChanged([
        { id: 'file_Id_1', name: 'file_name_1', type: FILE_TYPE, selected: true } as ConnectFileOrFolderItem,
        { id: 'file_Id_2', name: 'file_name_2', type: FILE_TYPE, selected: true } as ConnectFileOrFolderItem,
        { id: 'file_Id_3', name: 'file_name_3', type: FILE_TYPE, selected: true } as ConnectFileOrFolderItem,
      ]);
      component.addDrawings();

      expect(component.close.emit).toHaveBeenCalledTimes(1);

      let selectedFileIds = [];
      component.selectedFileIds$.pipe(take(1)).subscribe((selFileIds) => {
        selectedFileIds = selFileIds;
      });

      flush();

      expect(selectedFileIds).toEqual(['file_Id_1', 'file_Id_2', 'file_Id_3']);

      expect(projectFilesFacade.downloadConnectFile).toHaveBeenCalledTimes(3);
      expect(projectFilesFacade.downloadConnectFile).toHaveBeenCalledWith('file_Id_1');
      expect(projectFilesFacade.downloadConnectFile).toHaveBeenCalledWith('file_Id_2');
      expect(projectFilesFacade.downloadConnectFile).toHaveBeenCalledWith('file_Id_3');

      expect(drawingsFacade.uploadDrawings).not.toHaveBeenCalled();
      expect(console.log).toHaveBeenCalledExactlyOnceWith('error');
    }));

    it('should pass prefix and suffix from signals when adding drawings from Connect', fakeAsync(() => {
      const filesAndFolders: FSObject[] = [
        { id: 'sub_folder_Id', nm: 'sub_folder', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'file_Id_1', nm: 'file_name_1.pdf', pid: 'sub_folder_Id', tp: FILE_TYPE },
      ];

      projectsApi.filesAndFolders$ = of(filesAndFolders);
      jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(true));
      jest.spyOn(drawingsFacade, 'isAutoRenameEnabled').mockImplementation(signal(true));

      createComponent();

      component.autoRenamePrefix.set('DRAWING_');
      component.autoRenameSuffix.set('_V1');

      component.onFileSelectionChanged([
        { id: 'file_Id_1', name: 'file_name_1.pdf', type: FILE_TYPE, selected: true } as ConnectFileOrFolderItem,
      ]);
      component.addDrawings();

      flush();

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledExactlyOnceWith(
        [{ blob: {} as Blob, fileName: 'file_name_1.pdf', connectFileId: 'file_Id_1' }],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: true,
          autoRenamePrefix: 'DRAWING_',
          autoRenameSuffix: '_V1',
          storeFileTextData: false,
        }
      );

      expect(component.autoRenamePrefix()).toBe('DRAWING_');
      expect(component.autoRenameSuffix()).toBe('_V1');
    }));
  });

  describe('file upload to Connect', () => {
    it('should upload file to Connect and Conversion service', async () => {
      // Create a mock File object
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });
      (projectFilesFacade.uploadFileToConnect as jest.Mock).mockReturnValue(
        Promise.resolve({ connectFileIdPromise: 'connectFileId' })
      );
      (drawingsFacade.uploadDrawings as jest.Mock).mockImplementation(async (files) => {
        const connectFileId = await files[0].connectFileId;
        expect(connectFileId).toEqual('connectFileId');
      });

      jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(true));

      createComponent();

      expect(component.uploadMoreEnabled).toBeFalse();

      await component.onFileUploaded(mockFile);

      expect(component.isDropZoneActive).toBeFalse();
      expect(component.uploadInProgress).toBeTrue();
      expect(projectFilesFacade.uploadFileToConnect).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledExactlyOnceWith(
        [{ blob: mockFile, fileName: 'mock_filename.pdf', connectFileId: expect.anything() }],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: true,
          autoRenamePrefix: '',
          autoRenameSuffix: '',
          storeFileTextData: false,
        }
      );
      expect(component.filesToUpload).toEqual([{ name: fileName, uploadInProgress: false, uploadSuccessIcon: true }]);
      expect(component.uploadMoreEnabled).toBeTrue();
    });

    it('should display failed upload icon when upload to Trimble Connect failed', async function () {
      // Create a mock File object
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });
      (projectFilesFacade.uploadFileToConnect as jest.Mock).mockReturnValue(Promise.reject('upload to Connect failed'));
      (drawingsFacade.uploadDrawings as jest.Mock).mockImplementation(async (files) => {
        await files[0].connectFileId;
      });
      jest.spyOn(console, 'error').mockImplementation();

      createComponent();
      await component.onFileUploaded(mockFile);

      expect(component.filesToUpload).toEqual([{ name: fileName, uploadInProgress: false, uploadSuccessIcon: false }]);
      expect(console.error).toHaveBeenCalledWith('upload to Connect failed');
    });

    it('should still upload to MEP services, if the user does not have access to the Connect project', async function () {
      // Create a mock File object
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });
      jest.spyOn(projectsApi, 'permissionDeniedProjectsIds$', 'get').mockReturnValue(of([]));
      (drawingsFacade.uploadDrawings as jest.Mock).mockImplementation(async (files) => {
        const connectFileId = await files[0].connectFileId;
        expect(connectFileId).toBeUndefined();
      });
      projectsApi.selectedProject$ = of({
        id: 'selected_project_Id',
        name: 'selected_project_name',
        rootId: project_root_Id,
        access: NO_ACCESS,
      } as Project);

      jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(true));

      createComponent();

      expect(component.uploadMoreEnabled).toBeFalse();

      await component.onFileUploaded(mockFile);

      expect(projectFilesFacade.uploadFileToConnect).not.toHaveBeenCalled();
      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledExactlyOnceWith(
        [{ blob: mockFile, fileName: 'mock_filename.pdf', connectFileId: expect.anything() }],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: true,
          autoRenamePrefix: '',
          autoRenameSuffix: '',
          storeFileTextData: false,
        }
      );
      expect(component.filesToUpload).toEqual([{ name: fileName, uploadInProgress: false, uploadSuccessIcon: true }]);
      expect(component.uploadMoreEnabled).toBeTrue();
    });

    it('should still upload to MEP services, if the user does not have permissions to upload to the selected Connect project', async function () {
      // Create a mock File object
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });
      jest.spyOn(projectsApi, 'permissionDeniedProjectsIds$', 'get').mockReturnValue(of(['selected_project_Id']));
      (projectFilesFacade.uploadFileToConnect as jest.Mock).mockReturnValue(
        Promise.resolve({ connectFileIdPromise: 'connectFileId' })
      );
      (drawingsFacade.uploadDrawings as jest.Mock).mockImplementation(async (files) => {
        const connectFileId = await files[0].connectFileId;
        expect(connectFileId).toBeUndefined();
      });

      jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(true));

      createComponent();

      expect(component.uploadMoreEnabled).toBeFalse();

      await component.onFileUploaded(mockFile);

      expect(projectFilesFacade.uploadFileToConnect).not.toHaveBeenCalled();
      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledExactlyOnceWith(
        [{ blob: mockFile, fileName: 'mock_filename.pdf', connectFileId: expect.anything() }],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: true,
          autoRenamePrefix: '',
          autoRenameSuffix: '',
          storeFileTextData: false,
        }
      );
      expect(component.filesToUpload).toEqual([{ name: fileName, uploadInProgress: false, uploadSuccessIcon: true }]);
      expect(component.uploadMoreEnabled).toBeTrue();
    });

    it('should reset upload options on AddMoreDrawings()', () => {
      createComponent();

      component.addMoreDrawings();

      expect(component.uploadInProgress).toBeFalse();
      expect(component.uploadMoreEnabled).toBeFalse();
      expect(component.filesToUpload).toEqual([]);
    });

    it('should pass prefix and suffix values from signals when uploading', async () => {
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });
      (projectFilesFacade.uploadFileToConnect as jest.Mock).mockReturnValue(
        Promise.resolve({ connectFileIdPromise: 'connectFileId' })
      );
      jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(true));
      jest.spyOn(drawingsFacade, 'isAutoRenameEnabled').mockImplementation(signal(true));

      createComponent();

      component.autoRenamePrefix.set('PRE_');
      component.autoRenameSuffix.set('_SUF');

      await component.onFileUploaded(mockFile);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledExactlyOnceWith(
        [{ blob: mockFile, fileName: 'mock_filename.pdf', connectFileId: expect.anything() }],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: true,
          autoRenamePrefix: 'PRE_',
          autoRenameSuffix: '_SUF',
          storeFileTextData: false,
        }
      );

      expect(component.autoRenamePrefix()).toBe('PRE_');
      expect(component.autoRenameSuffix()).toBe('_SUF');
    });

    it('should pass empty prefix and suffix when autoRename is disabled', async () => {
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });
      (projectFilesFacade.uploadFileToConnect as jest.Mock).mockReturnValue(
        Promise.resolve({ connectFileIdPromise: 'connectFileId' })
      );
      jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(false));

      createComponent();

      await component.onFileUploaded(mockFile);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledExactlyOnceWith(
        [{ blob: mockFile, fileName: 'mock_filename.pdf', connectFileId: expect.anything() }],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: false,
          storeFileTextData: false,
        }
      );
    });

    it('should pass storeFileTextData as true when textSearchApiService.isTextSearchEnabled emits true', async () => {
      const fileContent = 'mock content';
      const fileName = 'mock_filename.pdf';
      const fileType = 'pdf';
      const mockFile = new File([fileContent], fileName, { type: fileType });
      (projectFilesFacade.uploadFileToConnect as jest.Mock).mockReturnValue(
        Promise.resolve({ connectFileIdPromise: 'connectFileId' })
      );
      jest.spyOn(drawingsFacade, 'runTitleBlockExtraction').mockImplementation(signal(true));
      jest.spyOn(textSearchApiService, 'isTextSearchEnabled').mockImplementation(signal(true));

      createComponent();

      await component.onFileUploaded(mockFile);

      expect(drawingsFacade.uploadDrawings).toHaveBeenCalledExactlyOnceWith(
        [{ blob: mockFile, fileName: 'mock_filename.pdf', connectFileId: expect.anything() }],
        {
          estimateId: 'selected_estimate_Id',
          autoRenameDrawings: true,
          autoRenamePrefix: '',
          autoRenameSuffix: '',
          storeFileTextData: true,
        }
      );
    });
  });
});
