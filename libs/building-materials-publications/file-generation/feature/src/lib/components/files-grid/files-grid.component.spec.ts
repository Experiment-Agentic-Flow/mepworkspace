import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  Export,
  ExportFileActions,
  ExportFileStatus,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { Subject } from 'rxjs';
import { NotificationsManagerService } from '../../services';

import { FilesGridComponent } from './files-grid.component';

describe('FilesGridComponent', () => {
  let component: FilesGridComponent;
  let fixture: ComponentFixture<FilesGridComponent>;
  let fileGenerationFacadeMock: {
    downloadFile: jest.Mock;
    deleteExport: jest.Mock;
    deletedExportFileName$: Subject<string | null>;
  };
  let notificationsManagerMock: { showInfo: jest.Mock; showSuccess: jest.Mock; showWarning: jest.Mock };

  const mockFiles: Export[] = [
    {
      id: 'export-1',
      fileName: 'Easton Bussman.pdf',
      status: ExportFileStatus.Ready,
      changes: true,
      publicationType: 'ES',
      section: '100',
      page: '1',
      manufacturerName: 'Easton Bussman',
      manufacturerUCC: '000001',
      tscZone: '0',
      cancelDate: '04/22/2026',
      createdAt: '04/22/2026',
      createdByName: 'Test User',
      formatName: 'Test Format',
      fieldSetName: 'Test Field Set',
    },
  ];

  beforeEach(async () => {
    fileGenerationFacadeMock = {
      downloadFile: jest.fn(),
      deleteExport: jest.fn(),
      deletedExportFileName$: new Subject<string | null>(),
    };

    notificationsManagerMock = {
      showInfo: jest.fn(),
      showSuccess: jest.fn(),
      showWarning: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [FilesGridComponent],
      providers: [
        {
          provide: FileGenerationFacade,
          useValue: fileGenerationFacadeMock,
        },
        {
          provide: NotificationsManagerService,
          useValue: notificationsManagerMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FilesGridComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('files', mockFiles);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept files input data', () => {
    expect(component.files()).toEqual(mockFiles);
    expect(component.files()?.length).toBe(1);
    expect(component.files()?.[0].fileName).toBe('Easton Bussman.pdf');
    expect(component.files()?.[0].status).toBe('Ready');
  });

  it('should call downloadFile when action is Export', () => {
    component.executeFileAction(ExportFileActions.Export, mockFiles[0]);

    expect(fileGenerationFacadeMock.downloadFile).toHaveBeenCalledWith('export-1', 'Easton Bussman.pdf');
    expect(notificationsManagerMock.showInfo).toHaveBeenCalledWith(
      'Easton Bussman.pdf',
      'download has started. Please wait.'
    );
  });

  it('should call deleteExport when action is Delete and file is not InProgress', () => {
    component.executeFileAction(ExportFileActions.Delete, mockFiles[0]);

    expect(fileGenerationFacadeMock.deleteExport).toHaveBeenCalledWith('export-1');
  });

  it('should show warning when action is Delete and file is InProgress', () => {
    const inProgressFile = { ...mockFiles[0], status: ExportFileStatus.InProgress };

    component.executeFileAction(ExportFileActions.Delete, inProgressFile);

    expect(notificationsManagerMock.showWarning).toHaveBeenCalledWith(
      'File is in progress.',
      'Publication cannot be deleted while processing.'
    );
  });

  it('should show success notification when deletedExportFileName$ emits a value', () => {
    fileGenerationFacadeMock.deletedExportFileName$.next('Easton Bussman.pdf');
    fixture.detectChanges();

    expect(notificationsManagerMock.showSuccess).toHaveBeenCalledWith(
      'Easton Bussman.pdf',
      'was successfully deleted.'
    );
  });
});
