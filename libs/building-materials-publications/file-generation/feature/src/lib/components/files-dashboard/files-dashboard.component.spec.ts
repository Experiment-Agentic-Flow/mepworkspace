import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { format as formatDate } from 'date-fns';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import { Export, ExportFileStatus } from '@hcworkspace/building-materials-publications/file-generation/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MockComponent, MockInstance, MockModule } from 'ng-mocks';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { NotificationsManagerService } from '../../services';
import { FilesGridComponent } from '../files-grid/files-grid.component';
import { GenerateFileButtonComponent } from '../generate-file-button/generate-file-button.component';
import { FilesDashboardComponent } from './files-dashboard.component';

const MockFilesGrid = MockComponent(FilesGridComponent);
const MockGenerateFileButton = MockComponent(GenerateFileButtonComponent);

jest.mock('date-fns', () => ({
  ...jest.requireActual('date-fns'),
  format: jest.fn(),
}));

const mockExport: Export = {
  id: 'export-1',
  fileName: 'Test.pdf',
  status: ExportFileStatus.Ready,
  changes: false,
  publicationType: 'ES',
  section: '100',
  page: '1',
  manufacturerName: 'Test Manufacturer',
  manufacturerUCC: '000001',
  tscZone: '0',
  cancelDate: '04/22/2026',
  createdAt: '04/22/2026',
  createdByName: 'Test User',
  formatName: 'Test Format',
  fieldSetName: 'Test Field Set',
};

describe('FilesDashboardComponent', () => {
  let component: FilesDashboardComponent;
  let fixture: ComponentFixture<FilesDashboardComponent>;
  let fileGenerationFacadeMock: {
    getExports$: any;
    deletedExportFileName$: any;
    lastProcessedExport$: any;
    isFailedToDownloadFile$: any;
    selectedDownloadingFileName$: any;
    getExports: jest.Mock;
  };
  let notificationsManagerMock: { showSuccess: jest.Mock; showInfo: jest.Mock; showError: jest.Mock };

  const createComponent = () => {
    fixture = TestBed.createComponent(FilesDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(() => {
    jest.resetAllMocks();
    (formatDate as jest.Mock).mockReturnValue('Jan 1 2000 12:00 AM');
    MockInstance(FilesGridComponent, 'isFilterSortingApplied', signal(false));

    fileGenerationFacadeMock = {
      getExports$: EMPTY,
      deletedExportFileName$: EMPTY,
      lastProcessedExport$: EMPTY,
      isFailedToDownloadFile$: EMPTY,
      selectedDownloadingFileName$: EMPTY,
      getExports: jest.fn(),
    };

    notificationsManagerMock = {
      showSuccess: jest.fn(),
      showInfo: jest.fn(),
      showError: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [FilesDashboardComponent],
      providers: [
        { provide: FileGenerationFacade, useValue: fileGenerationFacadeMock },
        { provide: NotificationsManagerService, useValue: notificationsManagerMock },
        provideRouter([]),
      ],
    }).overrideComponent(FilesDashboardComponent, {
      remove: { imports: [FilesGridComponent, GenerateFileButtonComponent, SharedUserInterfaceMepSpinnerModule] },
      add: { imports: [MockFilesGrid, MockGenerateFileButton, MockModule(SharedUserInterfaceMepSpinnerModule)] },
    });
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call getExports when initialized', () => {
      createComponent();
      expect(fileGenerationFacadeMock.getExports).toHaveBeenCalledTimes(1);
    });

    it('should not set exportFiles when getExports emits null', () => {
      fileGenerationFacadeMock.getExports$ = new BehaviorSubject<Export[]>(null).asObservable();
      createComponent();

      expect(component.exportFiles()).toBeNull();
    });
  });

  describe('loading', () => {
    it('should be true when exportFiles has not emitted', () => {
      createComponent();
      expect(component.loading()).toBe(true);
    });

    it('should be false when exportFiles has emitted', () => {
      fileGenerationFacadeMock.getExports$ = new BehaviorSubject<Export[]>([mockExport]).asObservable();
      createComponent();
      expect(component.loading()).toBe(false);
    });
  });

  describe('totalFileItems', () => {
    it('should return 0 when exportFiles has not emitted', () => {
      createComponent();
      expect(component.totalFileItems()).toBe(0);
    });

    it('should return 0 when exportFiles is an empty array', () => {
      fileGenerationFacadeMock.getExports$ = new BehaviorSubject<Export[]>([]).asObservable();
      createComponent();
      expect(component.totalFileItems()).toBe(0);
    });

    it('should return the count of export files', () => {
      fileGenerationFacadeMock.getExports$ = new BehaviorSubject<Export[]>([mockExport]).asObservable();
      createComponent();
      expect(component.totalFileItems()).toBe(1);
    });
  });

  describe('lastProcessedExport effect', () => {
    it('should show success notification when a file is ready', () => {
      const lastProcessedExport$ = new BehaviorSubject<Export | null>(null);
      fileGenerationFacadeMock.lastProcessedExport$ = lastProcessedExport$.asObservable();
      createComponent();

      lastProcessedExport$.next({ ...mockExport, status: ExportFileStatus.Ready });
      fixture.detectChanges();

      expect(notificationsManagerMock.showSuccess).toHaveBeenCalledWith('Test.pdf', 'file was generated.');
    });

    it('should show info notification when a file is in progress', () => {
      const lastProcessedExport$ = new BehaviorSubject<Export | null>(null);
      fileGenerationFacadeMock.lastProcessedExport$ = lastProcessedExport$.asObservable();
      createComponent();

      lastProcessedExport$.next({ ...mockExport, status: ExportFileStatus.InProgress });
      fixture.detectChanges();

      expect(notificationsManagerMock.showInfo).toHaveBeenCalledWith('Test.pdf', 'file is generating. Please wait.');
    });

    it('should show success notification when a file is merged', () => {
      const lastProcessedExport$ = new BehaviorSubject<Export | null>(null);
      fileGenerationFacadeMock.lastProcessedExport$ = lastProcessedExport$.asObservable();
      createComponent();

      lastProcessedExport$.next({ ...mockExport, status: ExportFileStatus.Merged });
      fixture.detectChanges();

      expect(notificationsManagerMock.showSuccess).toHaveBeenCalledWith('Test.pdf', 'file was merged.');
    });

    it('should show error notification when file merge fails', () => {
      const lastProcessedExport$ = new BehaviorSubject<Export | null>(null);
      fileGenerationFacadeMock.lastProcessedExport$ = lastProcessedExport$.asObservable();
      createComponent();

      lastProcessedExport$.next({ ...mockExport, status: ExportFileStatus.MergeFailed });
      fixture.detectChanges();

      expect(notificationsManagerMock.showError).toHaveBeenCalledWith('Test.pdf', 'file merge failed.');
    });

    it('should show error notification when a file generation fails', () => {
      const lastProcessedExport$ = new BehaviorSubject<Export | null>(null);
      fileGenerationFacadeMock.lastProcessedExport$ = lastProcessedExport$.asObservable();
      createComponent();

      lastProcessedExport$.next({ ...mockExport, status: ExportFileStatus.Failed });
      fixture.detectChanges();

      expect(notificationsManagerMock.showError).toHaveBeenCalledWith('Test.pdf', 'file generation failed.');
    });

    it('should not show any notification when lastProcessedExport is null', () => {
      const lastProcessedExport$ = new BehaviorSubject<Export | null>(null);
      fileGenerationFacadeMock.lastProcessedExport$ = lastProcessedExport$.asObservable();
      createComponent();

      expect(notificationsManagerMock.showSuccess).not.toHaveBeenCalled();
      expect(notificationsManagerMock.showInfo).not.toHaveBeenCalled();
      expect(notificationsManagerMock.showError).not.toHaveBeenCalled();
    });
  });

  describe('deletedFileName effect', () => {
    it('should show success notification when a file is deleted', () => {
      const deletedFileName$ = new BehaviorSubject<string | null>(null);
      fileGenerationFacadeMock.deletedExportFileName$ = deletedFileName$.asObservable();
      createComponent();

      deletedFileName$.next('Test.pdf');
      fixture.detectChanges();

      expect(notificationsManagerMock.showSuccess).toHaveBeenCalledWith('Test.pdf', 'was successfully deleted.');
    });

    it('should not show success notification when deletedFileName is null', () => {
      const deletedFileName$ = new BehaviorSubject<string | null>(null);
      fileGenerationFacadeMock.deletedExportFileName$ = deletedFileName$.asObservable();
      createComponent();

      expect(notificationsManagerMock.showSuccess).not.toHaveBeenCalled();
    });
  });

  describe('download failed effect', () => {
    it('should show error notification when download fails', () => {
      const isFailedToDownloadFile$ = new BehaviorSubject<boolean>(false);
      const selectedDownloadingFileName$ = new BehaviorSubject<string | null>('Test.pdf');
      fileGenerationFacadeMock.isFailedToDownloadFile$ = isFailedToDownloadFile$.asObservable();
      fileGenerationFacadeMock.selectedDownloadingFileName$ = selectedDownloadingFileName$.asObservable();
      createComponent();

      isFailedToDownloadFile$.next(true);
      fixture.detectChanges();

      expect(notificationsManagerMock.showError).toHaveBeenCalledWith('Test.pdf', 'download failed.');
    });

    it('should not show error notification when download has not failed', () => {
      const isFailedToDownloadFile$ = new BehaviorSubject<boolean>(false);
      fileGenerationFacadeMock.isFailedToDownloadFile$ = isFailedToDownloadFile$.asObservable();
      createComponent();

      expect(notificationsManagerMock.showError).not.toHaveBeenCalled();
    });
  });

  describe('openGenerateNewFileWizard', () => {
    it('should navigate to the file generation wizard', () => {
      createComponent();
      const router = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

      component.openGenerateNewFileWizard();

      expect(navigateSpy).toHaveBeenCalledWith(['/file-generation/wizard']);
    });
  });

  describe('mapExportFiles', () => {
    it('should format createdAt when it is truthy', () => {
      (formatDate as jest.Mock).mockReturnValue('May 1 2026 03:00 PM');
      fileGenerationFacadeMock.getExports$ = new BehaviorSubject<Export[]>([
        { ...mockExport, createdAt: '2026-05-01 15:00:35Z' },
      ]).asObservable();

      createComponent();

      expect(formatDate).toHaveBeenCalledWith(new Date('2026-05-01 15:00:35Z'), 'LLL d y hh:mm a');
      expect(component.exportFiles()[0].createdAt).toBe('MAY 1 2026 03:00 PM');
    });

    it('should keep createdAt as-is when it is empty', () => {
      fileGenerationFacadeMock.getExports$ = new BehaviorSubject<Export[]>([
        { ...mockExport, createdAt: null },
      ]).asObservable();
      createComponent();

      expect(formatDate).not.toHaveBeenCalled();
      expect(component.exportFiles()[0].createdAt).toBeNull();
    });

    it('should format mergeDate when it is truthy', () => {
      (formatDate as jest.Mock).mockReturnValue('May 1 2026 03:00 PM');
      fileGenerationFacadeMock.getExports$ = new BehaviorSubject<Export[]>([
        { ...mockExport, createdAt: null, mergeDate: '2026-05-01 15:00:35Z' },
      ]).asObservable();
      createComponent();

      expect(formatDate).toHaveBeenCalledWith(new Date('2026-05-01 15:00:35Z'), 'LLL d y hh:mm a');
      expect(component.exportFiles()[0].mergeDate).toBe('MAY 1 2026 03:00 PM');
    });

    it('should keep mergeDate as-is when it is empty', () => {
      fileGenerationFacadeMock.getExports$ = new BehaviorSubject<Export[]>([
        { ...mockExport, mergeDate: null },
      ]).asObservable();
      createComponent();

      expect(formatDate).toHaveBeenCalledTimes(1);
      expect(component.exportFiles()[0].mergeDate).toBeNull();
    });
  });
});
