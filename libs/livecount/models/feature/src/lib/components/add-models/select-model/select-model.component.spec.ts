import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';
import { SelectModelComponent } from './select-model.component';
import { ModelsFacade, ModelsService } from '@hcworkspace/livecount/models/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { StateService } from '../../../application-services/state.service';
import { ProjectFilesSelectorComponent } from '@hcworkspace/shared/platform/project-files/feature';
import { combineLatest, EMPTY, of } from 'rxjs';
import { FileProcessingStatus, ProcessedStatusCode, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MepInfographicCompactComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
import { FOLDER_TYPE, FILE_TYPE, ConnectFileOrFolderItem, FileOrFolderSelectionDisabledInfo } from '@hcworkspace/shared/estimating/drawings/model';
import { map, switchMap, take } from 'rxjs/operators';
import { FSObject } from 'trimble-connect-sdk';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

const projectsApiMock: { [K in keyof Partial<ProjectsApi>]: jest.SpyInstance } = {
  getFileProcessingStatus: jest.fn()
};

describe('SelectModelComponent', () => {
  let component: SelectModelComponent;
  let fixture: ComponentFixture<SelectModelComponent>;
  let modelsFacade: ModelsFacade;
  let modelsService: ModelsService;
  let stateService: StateService;
  const project_root_Id = 'project_root_Id';

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade);
    spyOnAllFunctions(modelsFacade);
    projectsApiMock.getFileProcessingStatus.mockReturnValue(of({
      status: ProcessedStatusCode
    } as FileProcessingStatus))

    modelsService = MockService(ModelsService, {});
    spyOnAllFunctions(modelsService);
    (modelsService.loadConnectFileThumbnail as jest.Mock).mockReturnValue(Promise.resolve({} as Blob));

    stateService = MockService(StateService, {
      customerId$: of('customerId'),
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

    await TestBed.configureTestingModule({
      declarations: [
        SelectModelComponent,
        MockComponent(ProjectFilesSelectorComponent),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(MepInfographicCompactComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxPopupModule,
      ],
      providers: [
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: ModelsService, useValue: modelsService },
        { provide: StateService, useValue: stateService },
        { provide: ProjectsApi, useValue: projectsApiMock }
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(SelectModelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.close, 'emit').mockImplementation(() => {});
    jest.spyOn(component.continue, 'emit').mockImplementation(() => {});
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('selectedEstimateName should be set', () => {
    stateService.selectedEstimate$ = of({ name: 'AddModelEstimate' } as Estimate);
    createComponent();
    expect(component.selectedEstimateName).toEqual('AddModelEstimate');
  });

  it('documentManagerRouteLink should be set', () => {
    stateService.documentManagerRouteLink = '/document-manager';
    createComponent();
    expect(component.documentManagerRouteLink).toEqual('/document-manager');
  });

  describe('modelsFilesOrFolders$', () => {
    it('should not include folders which do not contain files', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();

      component.modelsFilesOrFolders$.pipe(take(1)).subscribe((modelsFilesOrFolders) => {
        expect(modelsFilesOrFolders).toEqual([
          expect.objectContaining({
            id: 'File_1_Id',
            name: 'File_1.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          }),
          expect.objectContaining({
            id: 'File_2_Id',
            name: 'File_2.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          }),
          expect.objectContaining({
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          }),
          expect.objectContaining({
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          }),
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should not include files with unsupported extension', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.jpg', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.tiff', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_4_Id', nm: 'File_4.tif', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_5_Id', nm: 'File_5.png', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'Folder_2_Id', nm: 'Folder_2', pid: 'Folder_1_Id', tp: FOLDER_TYPE },
        { id: 'File_6_Id', nm: 'File_6.jpg', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
        { id: 'File_7_Id', nm: 'File_7.svg', pid: 'Folder_2_Id', tp: FOLDER_TYPE },
      ] as FSObject[]);

      createComponent();

      component.modelsFilesOrFolders$.pipe(take(1)).subscribe((modelsFilesOrFolders) => {
        expect(modelsFilesOrFolders).toEqual([
          expect.objectContaining({
            id: 'File_1_Id',
            name: 'File_1.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          }),
          expect.objectContaining({
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          }),
          expect.objectContaining({
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          }),
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should have folders and files sorted ascending by name', (done) => {
      stateService.filesAndFolders$ = of([
        { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_11_Id', nm: 'File_11.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
      ] as FSObject[]);

      createComponent();

      component.modelsFilesOrFolders$.pipe(take(1)).subscribe((modelsFilesOrFolders) => {
        expect(modelsFilesOrFolders).toEqual([
          expect.objectContaining({
            id: 'File_1_Id',
            name: 'File_1.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          }),
          expect.objectContaining({
            id: 'File_2_Id',
            name: 'File_2.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          }),
          expect.objectContaining({
            id: 'File_3_Id',
            name: 'File_3.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          }),
          expect.objectContaining({
            id: 'File_11_Id',
            name: 'File_11.skp',
            parentId: 'Folder_1_Id',
            type: FILE_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          }),
          expect.objectContaining({
            id: 'Folder_1_Id',
            name: 'Folder_1',
            parentId: project_root_Id,
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-closed.svg',
            expanded: false,
          }),
          expect.objectContaining({
            id: project_root_Id,
            name: 'selected_project_name',
            parentId: undefined, //root folder has no parent
            type: FOLDER_TYPE,
            selected: false,
            isAdded: false,
            icon: './assets/shared/images/folder-project.svg',
            expanded: true,
          }),
        ] as ConnectFileOrFolderItem[]);
        done();
      });
    });

    it('should set the selectionDisabled$ observable accurately', (done) => {
      const folder = { id: 'Folder_1_Id', nm: 'Folder_1', pid: project_root_Id, tp: FOLDER_TYPE } as FSObject;
      const files = [
        { id: 'File_1_Id', nm: 'File_1.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_2_Id', nm: 'File_2.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
        { id: 'File_3_Id', nm: 'File_3.skp', pid: 'Folder_1_Id', tp: FILE_TYPE },
      ] as FSObject[]
      stateService.filesAndFolders$ = of([
        folder,
        ...files
      ]);
      projectsApiMock
        .getFileProcessingStatus
        .mockImplementation((fileId, _) => {
          return of({
            fileId,
            status: fileId === 'File_1_Id' ? ProcessedStatusCode :
              fileId === 'File_2_Id' ? 99 : -1
          } as FileProcessingStatus)
        });
      const disabledReason = `This file needs to be converted to TrimBIM format before it can be added to a job.
                   To check status or initiate the conversion open this file in Trimble Connect or at Document Manager in LiveCount.`;

      createComponent();

      component.modelsFilesOrFolders$.pipe(
        switchMap(filesOrFolders => {
          return combineLatest(
            filesOrFolders
              .filter(x => x.type === FILE_TYPE)
              .map(x => x.selectionDisabled$)
          )
        })
      ).subscribe((filesProcessingStatus) => {
        expect(filesProcessingStatus).toEqual([
          { disabled: false, disabledReason: '' },
          { disabled: true, disabledReason },
          { disabled: true, disabledReason }
        ] as FileOrFolderSelectionDisabledInfo[]);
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
          name: 'File_1.skp',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          isAdded: false,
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
          name: 'File_1.skp',
          parentId: 'Folder_1_Id',
          type: FILE_TYPE,
          selected: false,
          isAdded: false,
        } as ConnectFileOrFolderItem,
      ]);

      component.selectedFileIds$.pipe(take(1)).subscribe((selectedFileIds) => {
        expect(selectedFileIds).toEqual(['File_1_Id']);
        done();
      });
    });
  });

  describe('cancelAddModelsModal', () => {
    it('should close the Add Models modal', () => {
      createComponent();
      component.cancelAddModelsModal();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });

  describe('onContinueToAddItemTypes', () => {
    it('should load file thumbnail from Trimble Connect and add model', fakeAsync(() => {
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
          id: 'file_Id',
          nm: 'file_name.skp',
          pid: 'folder_Id',
          tp: FILE_TYPE,
        },
      ];

      stateService.filesAndFolders$ = of(filesAndFolders);
      createComponent();

      component.onFileSelectionChanged([{ id: 'file_Id', type: FILE_TYPE, selected: true } as ConnectFileOrFolderItem]);
      component.onContinueToAddItemTypes();

      component.selectedFileIds$.pipe(take(1)).subscribe((selFileIds) => {
        expect(selFileIds).toEqual(['file_Id']);
      });

      expect(modelsService.loadConnectFileThumbnail).toHaveBeenCalledTimes(1);
      expect(modelsService.loadConnectFileThumbnail).toHaveBeenCalledWith('file_Id');
      expect(component.continue.emit).toHaveBeenCalled();
      expect(modelsFacade.loadModelProperties).toHaveBeenCalledWith('file_Id');
    }));
  });

  describe('cancelAddModelsModal', () => {
    it('should close the Add Models modal', () => {
      createComponent();
      component.cancelAddModelsModal();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });
});
