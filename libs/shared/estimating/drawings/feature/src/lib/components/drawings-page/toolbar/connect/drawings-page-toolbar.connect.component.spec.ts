import { provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddDrawingsMode, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, FILE_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoDirective, TranslocoTestingModule } from '@jsverse/transloco';
import { DxContextMenuModule, DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { FSObject } from 'trimble-connect-sdk';
import { ExportDrawingsComponent } from '../../../export-drawings/export-drawings.component';
import { DrawingsPageToolbarConnectComponent } from './drawings-page-toolbar.connect.component';

describe('DrawingsPageToolbarConnectComponent', () => {
  let drawingsFacade: DrawingsFacade;
  let mepToastService: MepToastService;
  let projectFilesFacade: ProjectFilesFacade;
  let projectsApi: ProjectsApi;
  let selectedDigitalDrawings: WritableSignal<Drawing[]>;

  beforeEach(async () => {
    selectedDigitalDrawings = signal<Drawing[]>([]);

    drawingsFacade = MockService(DrawingsFacade, {
      addDrawingsMode: signal(AddDrawingsMode.AddDrawings),
      allActiveDrawings: signal([]),
      patchDrawing: jest.fn(),
      selectedDigitalDrawings,
    });

    mepToastService = MockService(MepToastService, {
      error: jest.fn(),
      info: jest.fn(),
      success: jest.fn(),
    });

    projectFilesFacade = MockService(ProjectFilesFacade, {
      renameFileInConnect: jest.fn().mockName('renameFileInConnect'),
    });

    projectsApi = MockService(ProjectsApi, {
      selectedProject: signal(undefined),
      filesAndFolders: signal([]),
      getFilesAndFolders: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarConnectComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              drawingsFeature: {
                newDrawingList: {
                  connectSync: {
                    allDrawingsAreAlreadyIndividuallyInConnect: 'All drawings already uploaded.',
                    totalCountDrawingWillBeUploaded: '{{totalCount}} drawings will be uploaded.',
                    failCountFailedToUpload: '{{failCount}} drawings failed to upload.',
                    doneCountOutOfTotalCountUploaded: '{{doneCount}}/{{totalCount}} drawings uploaded.',
                    totalCountUploaded: '{{totalCount}} drawings uploaded.',
                  },
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: MepToastService, useValue: mepToastService },
        { provide: ProjectFilesFacade, useValue: projectFilesFacade },
        { provide: ProjectsApi, useValue: projectsApi },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(DrawingsPageToolbarConnectComponent, {
        set: {
          imports: [
            MockModule(DxContextMenuModule),
            MockModule(DxTooltipModule),
            TranslocoDirective,
            MockComponent(ExportDrawingsComponent),
            IconButtonComponent,
          ],
        },
      })
      .compileComponents();
  });

  let component: DrawingsPageToolbarConnectComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarConnectComponent>;

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent(inputs: { target: string | Element; selectedDrawings?: Drawing[] }) {
    selectedDigitalDrawings.set(inputs.selectedDrawings ?? []);
    fixture = TestBed.createComponent(DrawingsPageToolbarConnectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  describe('uploadIndividualDrawingsToTrimbleConnect', () => {
    it('happy', async () => {
      const selectedProject = {
        rootId: 'test-project-root-id',
      } as Project;
      jest.spyOn(projectsApi, 'selectedProject').mockImplementation(signal(selectedProject));
      const filesAndFolders = [
        { id: 'single-connect-file-id', tp: FILE_TYPE, pid: 'single-connect-folder-id' },
        { id: 'multiple-connect-file-id', tp: FILE_TYPE, pid: 'multiple-connect-folder-id' },
      ] as FSObject[];
      jest.spyOn(projectsApi, 'filesAndFolders').mockImplementation(signal(filesAndFolders));
      const allActiveDrawings = [
        { id: 'drawing-id_without-png-file', name: 'without png file' },
        {
          id: 'drawing-id_without-connect-file',
          name: 'without connect file',
          pngPath: 'test-png_without-connect-file',
        },
        {
          id: 'drawing-id_with-deleted-connect-file',
          name: 'deleted connect file',
          pngPath: 'test-png_with-deleted-connect-file',
          connectFileId: 'deleted-connect-file-id',
        },
        {
          id: 'drawing-id_with-single-connect-file',
          name: 'single connect file',
          pngPath: 'test-png_id_with-single-connect-file',
          connectFileId: 'single-connect-file-id',
        },
        {
          id: 'drawing-id_with-multiple-connect-file-1',
          numberText: 'M.1',
          name: 'multiple / connect file 1',
          pdfPath: 'test-pdf_id_with-multiple-connect-file-1',
          pngPath: 'test-png_id_with-multiple-connect-file-1',
          connectFileId: 'multiple-connect-file-id',
        },
        {
          id: 'drawing-id_with-multiple-connect-file-2',
          numberText: 'M.2',
          name: 'multiple / connect file 2',
          pdfPath: 'test-pdf_id_with-multiple-connect-file-2',
          pngPath: 'test-png_id_with-multiple-connect-file-2',
          connectFileId: 'multiple-connect-file-id',
        },
      ] as Drawing[];
      jest.spyOn(drawingsFacade, 'allActiveDrawings').mockReturnValue(allActiveDrawings);

      globalThis.fetch = jest.fn().mockImplementation((url: string) => {
        return Promise.resolve({
          blob: () => Promise.resolve(new Blob([`file content from ${url}`], { type: 'application/octet-stream' })),
        });
      });

      jest.spyOn(projectFilesFacade, 'uploadFileToConnect').mockImplementation(async (file: File, folderId: string) => {
        const connectFileId = `new-file_${file.name}_to-folder_${folderId}`;
        return { connectFileIdPromise: Promise.resolve(connectFileId) };
      });

      createComponent({ target: '#testTargetId' });
      await component.uploadIndividualDrawingsToTrimbleConnect();

      expect(TestBed.inject(Logger).error).not.toHaveBeenCalled();
      expect(mepToastService.error).not.toHaveBeenCalled();

      expect(mepToastService.info).toHaveBeenCalledWith('4 drawings will be uploaded.');
      expect(mepToastService.info).toHaveBeenCalledWith('1/4 drawings uploaded.');
      expect(mepToastService.info).toHaveBeenCalledWith('2/4 drawings uploaded.');
      expect(mepToastService.info).toHaveBeenCalledWith('3/4 drawings uploaded.');
      expect(mepToastService.info).not.toHaveBeenCalledWith('4/4 drawings uploaded.');
      expect(mepToastService.success).toHaveBeenCalledWith('4 drawings uploaded.');

      expect(drawingsFacade.patchDrawing).toHaveBeenCalledTimes(4);
      expect(drawingsFacade.patchDrawing).toHaveBeenCalledWith('drawing-id_without-connect-file', {
        connectFileId: 'new-file_without connect file.png_to-folder_test-project-root-id',
      });
      expect(drawingsFacade.patchDrawing).toHaveBeenCalledWith('drawing-id_with-deleted-connect-file', {
        connectFileId: 'new-file_deleted connect file.png_to-folder_test-project-root-id',
      });
      expect(drawingsFacade.patchDrawing).toHaveBeenCalledWith('drawing-id_with-multiple-connect-file-1', {
        connectFileId: 'new-file_M.1 - multiple %2F connect file 1.pdf_to-folder_multiple-connect-folder-id',
      });
      expect(drawingsFacade.patchDrawing).toHaveBeenCalledWith('drawing-id_with-multiple-connect-file-2', {
        connectFileId: 'new-file_M.2 - multiple %2F connect file 2.pdf_to-folder_multiple-connect-folder-id',
      });

      expect(projectsApi.getFilesAndFolders).toHaveBeenCalledAfter(jest.spyOn(drawingsFacade, 'patchDrawing'));
    });

    it('should show success toast and return early if there are no drawings to sync', async () => {
      const selectedProject = {} as Project;
      jest.spyOn(projectsApi, 'selectedProject').mockImplementation(signal(selectedProject));
      const filesAndFolders = [{ id: 'connect-file-id_1', tp: FILE_TYPE }] as FSObject[];
      jest.spyOn(projectsApi, 'filesAndFolders').mockImplementation(signal(filesAndFolders));
      const allActiveDrawings = [
        {
          id: 'drawing-id_1',
          name: 'drawing 1',
          pngPath: 'test-png_1',
          connectFileId: 'connect-file-id_1',
        },
      ] as Drawing[];
      jest.spyOn(drawingsFacade, 'allActiveDrawings').mockReturnValue(allActiveDrawings);

      createComponent({ target: '#testTargetId', selectedDrawings: [] });
      await component.uploadIndividualDrawingsToTrimbleConnect();

      expect(TestBed.inject(Logger).error).not.toHaveBeenCalled();
      expect(mepToastService.error).not.toHaveBeenCalled();
      expect(mepToastService.info).not.toHaveBeenCalled();

      expect(mepToastService.success).toHaveBeenCalledWith('All drawings already uploaded.');
      expect(projectsApi.getFilesAndFolders).not.toHaveBeenCalled();
    });

    it('should show error toast if some uploads fail, but still show progress for those that succeed', async () => {
      const selectedProject = {
        rootId: 'test-project-root-id',
      } as Project;
      jest.spyOn(projectsApi, 'selectedProject').mockImplementation(signal(selectedProject));
      const filesAndFolders = [] as FSObject[];
      jest.spyOn(projectsApi, 'filesAndFolders').mockImplementation(signal(filesAndFolders));
      const allActiveDrawings = [
        {
          id: 'drawing-id_1',
          name: 'drawing 1',
          pngPath: 'test-png_1',
        },
        {
          id: 'drawing-id_2',
          name: 'drawing 2',
          pngPath: 'test-png_2',
        },
        {
          id: 'drawing-id_3',
          name: 'drawing 3',
          pngPath: 'test-png_3',
        },
        {
          id: 'drawing-id_4',
          name: 'drawing 4',
          pngPath: 'test-png_4',
        },
      ] as Drawing[];
      jest.spyOn(drawingsFacade, 'allActiveDrawings').mockReturnValue(allActiveDrawings);

      globalThis.fetch = jest.fn().mockImplementation((url: string) => {
        return Promise.resolve({
          blob: () => Promise.resolve(new Blob([`file content from ${url}`], { type: 'application/octet-stream' })),
        });
      });

      jest.spyOn(projectFilesFacade, 'uploadFileToConnect').mockImplementation(async (file: File, folderId: string) => {
        if (file.name.includes('drawing 2')) {
          return Promise.reject(new Error('Upload failed for drawing 2'));
        }
        if (file.name.includes('drawing 4')) {
          return Promise.reject(new Error('Upload failed for drawing 4'));
        }
        const connectFileId = `new-file_${file.name}_to-folder_${folderId}`;
        return { connectFileIdPromise: Promise.resolve(connectFileId) };
      });

      createComponent({ target: '#testTargetId', selectedDrawings: [] });
      await component.uploadIndividualDrawingsToTrimbleConnect();

      expect(TestBed.inject(Logger).error).toHaveBeenCalledTimes(2);

      expect(mepToastService.info).toHaveBeenCalledWith('4 drawings will be uploaded.');
      expect(mepToastService.info).toHaveBeenCalledWith('1/4 drawings uploaded.');
      expect(mepToastService.info).not.toHaveBeenCalledWith('2/4 drawings uploaded.');
      expect(mepToastService.info).not.toHaveBeenCalledWith('3/4 drawings uploaded.');
      expect(mepToastService.info).not.toHaveBeenCalledWith('4/4 drawings uploaded.');
      expect(mepToastService.success).not.toHaveBeenCalled();
      expect(mepToastService.error).toHaveBeenCalledWith('2 drawings failed to upload.');

      expect(drawingsFacade.patchDrawing).toHaveBeenCalledTimes(2);
      expect(drawingsFacade.patchDrawing).toHaveBeenCalledWith('drawing-id_1', {
        connectFileId: 'new-file_drawing 1.png_to-folder_test-project-root-id',
      });
      expect(drawingsFacade.patchDrawing).toHaveBeenCalledWith('drawing-id_3', {
        connectFileId: 'new-file_drawing 3.png_to-folder_test-project-root-id',
      });
      expect(drawingsFacade.patchDrawing).not.toHaveBeenCalledWith('drawing-id_2', expect.anything());
      expect(drawingsFacade.patchDrawing).not.toHaveBeenCalledWith('drawing-id_4', expect.anything());

      expect(projectsApi.getFilesAndFolders).toHaveBeenCalledAfter(jest.spyOn(drawingsFacade, 'patchDrawing'));
    });

    it('should reset inProgress to false after early return when no drawings to sync', async () => {
      jest
        .spyOn(projectsApi, 'filesAndFolders')
        .mockImplementation(signal([{ id: 'connect-file-id_1', tp: FILE_TYPE } as FSObject]));
      jest.spyOn(drawingsFacade, 'allActiveDrawings').mockReturnValue([
        {
          id: 'drawing-id_1',
          name: 'drawing 1',
          pngPath: 'test-png_1',
          connectFileId: 'connect-file-id_1',
        } as Drawing,
      ]);

      createComponent({ target: '#testTargetId' });
      await component.uploadIndividualDrawingsToTrimbleConnect();

      expect(component.inProgress()).toBe(false);
      expect(projectsApi.getFilesAndFolders).not.toHaveBeenCalled();
    });

    it('should reset inProgress to false after completion', async () => {
      jest.spyOn(projectsApi, 'selectedProject').mockImplementation(signal({ rootId: 'root-id' } as Project));
      jest.spyOn(projectsApi, 'filesAndFolders').mockImplementation(signal([]));
      jest
        .spyOn(drawingsFacade, 'allActiveDrawings')
        .mockReturnValue([{ id: 'drawing-id_1', name: 'drawing 1', pngPath: 'test-png_1' } as Drawing]);
      globalThis.fetch = jest.fn().mockResolvedValue({ blob: () => Promise.resolve(new Blob()) });
      jest.spyOn(projectFilesFacade, 'uploadFileToConnect').mockResolvedValue({
        connectFileIdPromise: Promise.resolve('new-connect-id'),
      });

      createComponent({ target: '#testTargetId' });
      await component.uploadIndividualDrawingsToTrimbleConnect();

      expect(component.inProgress()).toBe(false);
      expect(projectsApi.getFilesAndFolders).toHaveBeenCalled();
    });
    it('should return false when no drawings are selected', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      expect(component.hasSelectedDrawings()).toBe(false);
    });

    it('should return true when drawings are selected', () => {
      const selectedDrawings = [
        { id: 'drawing-id_1', name: 'drawing 1' },
        { id: 'drawing-id_2', name: 'drawing 2' },
      ] as Drawing[];

      createComponent({ target: '#testTargetId', selectedDrawings });

      expect(component.hasSelectedDrawings()).toBe(true);
    });
  });

  describe('publishWithAnnotationsToTrimbleConnect', () => {
    it('should set showPublishDialog to true when called', async () => {
      const selectedDrawings = [{ id: 'drawing-id_1', name: 'drawing 1' }] as Drawing[];
      createComponent({ target: '#testTargetId', selectedDrawings });

      expect(component.showPublishDialog()).toBe(false);

      await component.publishWithAnnotationsToTrimbleConnect();

      expect(component.showPublishDialog()).toBe(true);
    });
  });

  describe('onPublishDialogDone', () => {
    it('should set showPublishDialog to false when called', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });
      component.showPublishDialog.set(true);

      expect(component.showPublishDialog()).toBe(true);
      component.onPublishDialogDone();

      expect(component.showPublishDialog()).toBe(false);
    });
  });

  describe('replaceIllegalFilenameCharacters', () => {
    it('should trim spaces and leading/trailing dots', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('  ..My Plan..  ');

      expect(result).toBe('My Plan');
    });

    it('should remove asterisks and encode reserved characters', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('Plan *#1?.pdf');

      expect(result).toBe('Plan %231%3F.pdf');
    });

    it('should remove only asterisks when they are present', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('A*B*C.txt');

      expect(result).toBe('ABC.txt');
    });

    it('should remove leading dots and keep inner dots', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('..v1.2.3');

      expect(result).toBe('v1.2.3');
    });

    it('should remove trailing dots and keep inner dots', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('v1.2.3...');

      expect(result).toBe('v1.2.3');
    });

    it('should keep inner double dots unchanged', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('A..B');

      expect(result).toBe('A..B');
    });

    it('should keep spaces unencoded after encoding', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('My Plan 01.pdf');

      expect(result).toBe('My Plan 01.pdf');
    });

    it('should encode < character', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('A<B');

      expect(result).toBe('A%3CB');
    });

    it('should encode > character', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('A>B');

      expect(result).toBe('A%3EB');
    });

    it('should encode : character', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('A:B');

      expect(result).toBe('A%3AB');
    });

    it('should encode " character', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('A"B');

      expect(result).toBe('A%22B');
    });

    it('should encode / character', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('A/B');

      expect(result).toBe('A%2FB');
    });

    it('should encode \\ character', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('A\\B');

      expect(result).toBe('A%5CB');
    });

    it('should encode | character', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('A|B');

      expect(result).toBe('A%7CB');
    });

    it('should encode ? character', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('A?B');

      expect(result).toBe('A%3FB');
    });

    it('should remove trailing dot after characters', () => {
      createComponent({ target: '#testTargetId', selectedDrawings: [] });

      const result = (component as any).replaceIllegalFilenameCharacters('ABC..');

      expect(result).toBe('ABC');
    });
  });

  describe('syncDrawingsNameToTrimbleConnect', () => {
    it('should not sync drawing names to trimble connect if there are not differences', async () => {
      const selectedProject = { rootId: 'root-id_1' } as Project;
      jest.spyOn(projectsApi, 'selectedProject').mockImplementation(signal(selectedProject));
      const filesAndFolders = [
        { id: 'connect-file-id_1', nm: 'drawing 1.pdf', tp: FILE_TYPE, pid: 'root-id_1' },
      ] as FSObject[];
      jest.spyOn(projectsApi, 'filesAndFolders').mockImplementation(signal(filesAndFolders));
      const allActiveDrawings = [
        {
          id: 'drawing-id_1',
          name: 'drawing 1',
          pdfPath: 'test-pdf_1',
          pngPath: 'test-png_1',
          connectFileId: 'connect-file-id_1',
        } as Drawing,
        { id: 'not-drawing' } as Drawing,
      ];
      jest.spyOn(drawingsFacade, 'allActiveDrawings').mockReturnValue(allActiveDrawings);

      jest.spyOn(projectFilesFacade, 'uploadFileToConnect').mockImplementation();

      createComponent({ target: '#testTargetId', selectedDrawings: [] });
      await component.syncDrawingsNameToTrimbleConnect();

      expect(projectFilesFacade.uploadFileToConnect).not.toHaveBeenCalled();
      expect(drawingsFacade.patchDrawing).not.toHaveBeenCalled();
      expect(projectFilesFacade.renameFileInConnect).not.toHaveBeenCalled();
      expect(projectsApi.getFilesAndFolders).not.toHaveBeenCalled();
    });

    it('should sync drawing names to trimble connect if drawings have different names', async () => {
      const selectedProject = {} as Project;
      jest.spyOn(projectsApi, 'selectedProject').mockImplementation(signal(selectedProject));
      const filesAndFolders = [
        { id: 'connect-file-id_1', nm: 'old drawing name.pdf', tp: FILE_TYPE, pid: 'root-id_1' },
      ] as FSObject[];
      jest.spyOn(projectsApi, 'filesAndFolders').mockImplementation(signal(filesAndFolders));
      const allActiveDrawings = [
        {
          id: 'drawing-id_1',
          name: 'new drawing name',
          pdfPath: 'test-pdf_1',
          pngPath: 'test-png_1',
          connectFileId: 'connect-file-id_1',
        } as Drawing,
      ];
      jest.spyOn(drawingsFacade, 'allActiveDrawings').mockReturnValue(allActiveDrawings);

      jest.spyOn(projectFilesFacade, 'uploadFileToConnect').mockImplementation();

      createComponent({ target: '#testTargetId', selectedDrawings: [] });
      await component.syncDrawingsNameToTrimbleConnect();

      expect(projectFilesFacade.uploadFileToConnect).not.toHaveBeenCalled();
      expect(drawingsFacade.patchDrawing).not.toHaveBeenCalled();
      expect(projectsApi.getFilesAndFolders).toHaveBeenCalled();
      expect(projectFilesFacade.renameFileInConnect).toHaveBeenCalledWith('connect-file-id_1', 'new drawing name.pdf');
    });

    it('should sync drawings names to trimble connect if drawings names are not in trimble connect', async () => {
      const selectedProject = { rootId: 'root-id_1' } as Project;
      jest.spyOn(projectsApi, 'selectedProject').mockImplementation(signal(selectedProject));
      const filesAndFolders = [
        { id: 'different-connect-file-id_1', nm: 'different drawing name.pdf', tp: FILE_TYPE, pid: 'root-id_1' },
      ] as FSObject[];
      jest.spyOn(projectsApi, 'filesAndFolders').mockImplementation(signal(filesAndFolders));
      const allActiveDrawings = [
        {
          id: 'drawing-id_1',
          name: 'new drawing name',
          pdfPath: 'test-pdf_1',
          pngPath: 'test-png_1',
          connectFileId: 'connect-file-id_1',
        } as Drawing,
        {
          id: 'drawing-id_2',
          name: 'new drawing name 2',
          pdfPath: 'test-pdf_2',
          pngPath: 'test-png_2',
        } as Drawing,
      ];
      jest.spyOn(drawingsFacade, 'allActiveDrawings').mockReturnValue(allActiveDrawings);

      jest.spyOn(projectFilesFacade, 'uploadFileToConnect').mockImplementation(async (file: File, folderId: string) => {
        const connectFileId = `new-file_${file.name}_to-folder_${folderId}`;
        return { connectFileIdPromise: Promise.resolve(connectFileId) };
      });

      globalThis.fetch = jest.fn().mockImplementation((url: string) => {
        return Promise.resolve({
          blob: () => Promise.resolve(new Blob([`file content from ${url}`], { type: 'application/octet-stream' })),
        });
      });

      createComponent({ target: '#testTargetId', selectedDrawings: [] });
      await component.syncDrawingsNameToTrimbleConnect();

      expect(projectsApi.getFilesAndFolders).toHaveBeenCalled();
      expect(projectFilesFacade.uploadFileToConnect).toHaveBeenCalledTimes(2);

      expect(projectFilesFacade.uploadFileToConnect).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'new drawing name.pdf' }),
        selectedProject.rootId
      );
      expect(projectFilesFacade.uploadFileToConnect).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'new drawing name 2.pdf' }),
        selectedProject.rootId
      );
      expect(drawingsFacade.patchDrawing).toHaveBeenCalledTimes(2);
      expect(drawingsFacade.patchDrawing).toHaveBeenCalledWith('drawing-id_1', {
        connectFileId: 'new-file_new drawing name.pdf_to-folder_root-id_1',
      });
      expect(drawingsFacade.patchDrawing).toHaveBeenCalledWith('drawing-id_2', {
        connectFileId: 'new-file_new drawing name 2.pdf_to-folder_root-id_1',
      });
      expect(projectFilesFacade.renameFileInConnect).not.toHaveBeenCalled();
    });

    it('should sync drawings names to trimble connect with unique drawing name', async () => {
      const selectedProject = { rootId: 'root-id_1' } as Project;
      jest.spyOn(projectsApi, 'selectedProject').mockImplementation(signal(selectedProject));
      const filesAndFolders = [
        { id: 'connect-file-id_1', nm: 'existing-drawing-name.pdf', tp: FILE_TYPE, pid: 'root-id_1' },
      ] as FSObject[];
      jest.spyOn(projectsApi, 'filesAndFolders').mockImplementation(signal(filesAndFolders));
      const allActiveDrawings = [
        {
          id: 'drawing-id',
          name: 'existing-drawing-name',
          pdfPath: 'test-pdf',
          pngPath: 'test-png',
        } as Drawing,
      ];
      jest.spyOn(drawingsFacade, 'allActiveDrawings').mockReturnValue(allActiveDrawings);

      jest.spyOn(projectFilesFacade, 'uploadFileToConnect').mockImplementation(async (file: File, folderId: string) => {
        const connectFileId = `new-file_${file.name}_to-folder_${folderId}`;
        return { connectFileIdPromise: Promise.resolve(connectFileId) };
      });

      globalThis.fetch = jest.fn().mockImplementation((url: string) => {
        return Promise.resolve({
          blob: () => Promise.resolve(new Blob([`file content from ${url}`], { type: 'application/octet-stream' })),
        });
      });

      createComponent({ target: '#testTargetId', selectedDrawings: [] });
      await component.syncDrawingsNameToTrimbleConnect();

      expect(projectsApi.getFilesAndFolders).toHaveBeenCalled();
      expect(projectFilesFacade.uploadFileToConnect).toHaveBeenCalledTimes(1);

      expect(projectFilesFacade.uploadFileToConnect).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'existing-drawing-name (1).pdf' }),
        selectedProject.rootId
      );

      expect(drawingsFacade.patchDrawing).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.patchDrawing).toHaveBeenCalledWith('drawing-id', {
        connectFileId: 'new-file_existing-drawing-name (1).pdf_to-folder_root-id_1',
      });

      expect(projectFilesFacade.renameFileInConnect).not.toHaveBeenCalled();
    });

    it('should reset inProgress to false after early return when no drawings to sync', async () => {
      jest
        .spyOn(projectsApi, 'filesAndFolders')
        .mockImplementation(
          signal([{ id: 'connect-file-id_1', nm: 'drawing 1.pdf', tp: FILE_TYPE, pid: 'root-id_1' } as FSObject])
        );
      jest.spyOn(drawingsFacade, 'allActiveDrawings').mockReturnValue([
        {
          id: 'drawing-id_1',
          name: 'drawing 1',
          pdfPath: 'test-pdf_1',
          pngPath: 'test-png_1',
          connectFileId: 'connect-file-id_1',
        } as Drawing,
      ]);

      createComponent({ target: '#testTargetId' });
      await component.syncDrawingsNameToTrimbleConnect();

      expect(component.inProgress()).toBe(false);
      expect(projectsApi.getFilesAndFolders).not.toHaveBeenCalled();
    });

    it('should reset inProgress to false after completion', async () => {
      jest.spyOn(projectsApi, 'selectedProject').mockImplementation(signal({ rootId: 'root-id_1' } as Project));
      jest.spyOn(projectsApi, 'filesAndFolders').mockImplementation(signal([]));
      jest
        .spyOn(drawingsFacade, 'allActiveDrawings')
        .mockReturnValue([
          { id: 'drawing-id_1', name: 'drawing 1', pdfPath: 'test-pdf_1', pngPath: 'test-png_1' } as Drawing,
        ]);
      globalThis.fetch = jest.fn().mockResolvedValue({ blob: () => Promise.resolve(new Blob()) });
      jest.spyOn(projectFilesFacade, 'uploadFileToConnect').mockResolvedValue({
        connectFileIdPromise: Promise.resolve('new-connect-id'),
      });

      createComponent({ target: '#testTargetId' });
      await component.syncDrawingsNameToTrimbleConnect();

      expect(component.inProgress()).toBe(false);
      expect(projectsApi.getFilesAndFolders).toHaveBeenCalled();
    });
  });
});
