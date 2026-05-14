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
    deletedExportFileName$: any;
    mergeExport: jest.Mock;
  };
  let notificationsManagerMock: { showInfo: jest.Mock; showSuccess: jest.Mock; showWarning: jest.Mock };
  let deletedExportFileName$: Subject<string | null>;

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
    deletedExportFileName$ = new Subject<string | null>();

    fileGenerationFacadeMock = {
      downloadFile: jest.fn(),
      deleteExport: jest.fn(),
      deletedExportFileName$: deletedExportFileName$.asObservable(),
      mergeExport: jest.fn(),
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

  it('should call mergeExport when action is Merge', () => {
    component.executeFileAction(ExportFileActions.Merge, mockFiles[0]);

    expect(fileGenerationFacadeMock.mergeExport).toHaveBeenCalledWith('export-1');
    expect(notificationsManagerMock.showInfo).toHaveBeenCalledWith(
      'Easton Bussman.pdf',
      'file is merging. Please wait.'
    );
  });

  describe('resetFilters', () => {
    it('should return early when dataGrid instance is not available', () => {
      (component as any).dataGrid = undefined;

      expect(() => component.resetFilters()).not.toThrow();
    });

    it('should clear filters and update isFilterApplied to false when no filter is active', () => {
      const mockInstance = {
        clearFilter: jest.fn(),
        getCombinedFilter: jest.fn().mockReturnValue(null),
      };
      (component as any).dataGrid = { instance: mockInstance };

      component.resetFilters();

      expect(mockInstance.clearFilter).toHaveBeenCalled();
      expect(component.isFilterApplied()).toBe(false);
    });

    it('should set isFilterApplied to true when a filter is active after reset', () => {
      const mockInstance = {
        clearFilter: jest.fn(),
        getCombinedFilter: jest.fn().mockReturnValue(['someFilter']),
      };
      (component as any).dataGrid = { instance: mockInstance };

      component.resetFilters();

      expect(mockInstance.clearFilter).toHaveBeenCalled();
      expect(component.isFilterApplied()).toBe(true);
    });
  });

  describe('updateFilterAppliedState', () => {
    it('should set isFilterApplied to false when no combined filter exists', () => {
      const mockInstance = { getCombinedFilter: jest.fn().mockReturnValue(null) };
      (component as any).dataGrid = { instance: mockInstance };

      (component as any).updateFilterAppliedState();

      expect(component.isFilterApplied()).toBe(false);
    });

    it('should set isFilterApplied to true when a combined filter exists', () => {
      const mockInstance = { getCombinedFilter: jest.fn().mockReturnValue(['status', '=', 'Ready']) };
      (component as any).dataGrid = { instance: mockInstance };

      (component as any).updateFilterAppliedState();

      expect(component.isFilterApplied()).toBe(true);
    });
  });

  describe('deletedFileName effect', () => {
    it('should show success notification when a file is deleted', () => {
      deletedExportFileName$.next('Easton Bussman.pdf');
      fixture.detectChanges();

      expect(notificationsManagerMock.showSuccess).toHaveBeenCalledWith(
        'Easton Bussman.pdf',
        'was successfully deleted.'
      );
    });

    it('should not show success notification when deletedFileName is null', () => {
      deletedExportFileName$.next(null);
      fixture.detectChanges();

      expect(notificationsManagerMock.showSuccess).not.toHaveBeenCalled();
    });
  });
});
