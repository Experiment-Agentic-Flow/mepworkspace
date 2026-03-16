import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed } from '@angular/core/testing';
import { ModelsFacade, ModelsService } from '@hcworkspace/livecount/models/data-access';
import {
  ConnectFileOrFolderItem,
  FILE_TYPE,
  FileOrFolderSelectionDisabledInfo,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectFilesSelectorComponent } from '@hcworkspace/shared/platform/project-files/feature';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { FileProcessingStatus, ProcessedStatusCode } from '@hcworkspace/shared/platform/projects/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepInfographicCompactComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent, DxScrollViewComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { combineLatest, EMPTY, of } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { FSObject } from 'trimble-connect-sdk';
import { StateService } from '../../../application-services/state.service';
import { SelectModelComponent } from './select-model.component';

const projectsApiMock: { [K in keyof Partial<ProjectsApi>]: jest.SpyInstance } = {
  getFileProcessingStatus: jest.fn(),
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
    projectsApiMock.getFileProcessingStatus.mockReturnValue(
      of({
        status: ProcessedStatusCode,
      } as FileProcessingStatus)
    );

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
      } as Project),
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
      ],
      providers: [
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: ModelsService, useValue: modelsService },
        { provide: StateService, useValue: stateService },
        { provide: ProjectsApi, useValue: projectsApiMock },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });
  function createComponent() {
    fixture = TestBed.createComponent(SelectModelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
      ] as FSObject[];
      stateService.filesAndFolders$ = of([folder, ...files]);
      projectsApiMock.getFileProcessingStatus.mockImplementation((fileId, _) => {
        return of({
          fileId,
          status: fileId === 'File_1_Id' ? ProcessedStatusCode : fileId === 'File_2_Id' ? 99 : -1,
        } as FileProcessingStatus);
      });
      const disabledReason = `translated text`;
      jest.spyOn(TestBed.inject(TranslocoService), 'translate').mockReturnValue(disabledReason);

      createComponent();

      component.modelsFilesOrFolders$
        .pipe(
          switchMap((filesOrFolders) => {
            return combineLatest(filesOrFolders.filter((x) => x.type === FILE_TYPE).map((x) => x.selectionDisabled$));
          })
        )
        .subscribe((filesProcessingStatus) => {
          expect(filesProcessingStatus).toEqual([
            { disabled: false, disabledReason: '' },
            { disabled: true, disabledReason },
            { disabled: true, disabledReason },
          ] as FileOrFolderSelectionDisabledInfo[]);
          done();
        });
    });
  });

  describe('onFileSelectionChanged', () => {
    it('should load file thumbnail and emit model selection details when file is selected', fakeAsync(() => {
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

      // Spy on modelSelected output
      jest.spyOn(component.modelSelected, 'emit');

      const mockBlob = new Blob([''], { type: 'image/png' });
      (modelsService.loadConnectFileThumbnail as jest.Mock).mockResolvedValue(mockBlob);

      component.onFileSelectionChanged([{ id: 'file_Id', type: FILE_TYPE, selected: true } as ConnectFileOrFolderItem]);

      // Verify the modelSelected event was emitted with correct data
      expect(component.modelSelected.emit).toHaveBeenCalledWith({
        allFilesPromises: expect.arrayContaining([expect.any(Promise)]),
        selectedCustomerId: 'customerId',
        selectedEstimateId: 'selected_estimate_Id',
        selectedProjectId: 'selected_project_Id',
      });
      expect(modelsService.loadConnectFileThumbnail).toHaveBeenCalledWith('file_Id');
    }));

    it('should emit model selection with no files when deselected', () => {
      createComponent();
      jest.spyOn(component.modelSelected, 'emit');

      component.onFileSelectionChanged([]);

      expect(component.modelSelected.emit).toHaveBeenCalledWith({
        allFilesPromises: [],
        selectedCustomerId: 'customerId',
        selectedEstimateId: 'selected_estimate_Id',
        selectedProjectId: 'selected_project_Id',
      });
    });
  });

  describe('Template rendering', () => {
    it('should display "Add model to" description when isAddNewVersion is false', () => {
      stateService.selectedEstimate$ = of({ id: 'est-id', name: 'Test Estimate' } as Estimate);
      createComponent();
      
      component.isAddNewVersion = false;
      fixture.detectChanges();

      const descriptionElement = fixture.nativeElement.querySelector('#selectModelDescription');
      expect(descriptionElement.textContent).toContain('modelsFeature.newModelList.addModelTo');
      expect(descriptionElement.textContent).toContain('Test Estimate');
      expect(descriptionElement.textContent).toContain('modelsFeature.newModelList.canSelectMoreFiles');
    });

    it('should display "Select new version" description when isAddNewVersion is true', () => {
      createComponent();
      
      component.isAddNewVersion = true;
      component.modelName = 'Building Model.ifc';
      fixture.detectChanges();

      const descriptionElement = fixture.nativeElement.querySelector('#selectModelDescription');
      expect(descriptionElement.textContent).toContain('modelsFeature.newModelList.selectNewVersion.description');
      expect(descriptionElement.textContent).toContain('Building Model.ifc');
    });

    it('should not display "Add model to" description when isAddNewVersion is true', () => {
      createComponent();
      
      component.isAddNewVersion = true;
      component.modelName = 'Test Model';
      fixture.detectChanges();

      const descriptionElement = fixture.nativeElement.querySelector('#selectModelDescription');
      expect(descriptionElement.textContent).not.toContain('modelsFeature.newModelList.addModelTo');
      expect(descriptionElement.textContent).not.toContain('modelsFeature.newModelList.canSelectMoreFiles');
    });

    it('should not display "Select new version" description when isAddNewVersion is false', () => {
      stateService.selectedEstimate$ = of({ id: 'est-id', name: 'Test Estimate' } as Estimate);
      createComponent();
      
      component.isAddNewVersion = false;
      fixture.detectChanges();

      const descriptionElement = fixture.nativeElement.querySelector('#selectModelDescription');
      expect(descriptionElement.textContent).not.toContain('modelsFeature.newModelList.selectNewVersion.description');
    });
  });
});
