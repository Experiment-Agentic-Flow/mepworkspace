import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileJob, User, ToastNotificationType } from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingDashboardComponent } from './file-processing-dashboard.component';
import { FileProcessingStatusPollingService } from '../../services/file-processing-status-polling.service';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';

describe('FileProcessingDashboardComponent', () => {
  let component: FileProcessingDashboardComponent;
  let fixture: ComponentFixture<FileProcessingDashboardComponent>;
  let facade: {
    getFiles: jest.Mock;
    loadUsers: jest.Mock;
    getManufacturers: jest.Mock;
    fileProcessingJobs$: BehaviorSubject<FileJob[]>;
    users$: BehaviorSubject<User[]>;
    comparisonApproved$: BehaviorSubject<boolean>;
    clearComparisonApproved: jest.Mock;
  };
  let statusPollingService: { sync: jest.Mock; stopAll: jest.Mock };
  let downloadFailureSubject: Subject<void>;

  beforeEach(async () => {
    downloadFailureSubject = new Subject<void>();
    facade = {
      uploadFileStatus$: new BehaviorSubject(null),
      uploadFileSuccess$: new Subject<void>(),
      uploadFileError$: new BehaviorSubject<string | null>(null),
      manufacturers$: new BehaviorSubject([]),
      fileProcessingJobs$: new BehaviorSubject<FileJob[]>([]),
      users$: new BehaviorSubject<User[]>([]),
      comparisonApproved$: new BehaviorSubject<boolean>(false),
      downloadRawFileFailure$: downloadFailureSubject.asObservable(),
      clearComparisonApproved: jest.fn(),
      uploadFile: jest.fn(),
      deleteFile: jest.fn(),
      getManufacturers: jest.fn(),
      saveFileMetadata: jest.fn(),
      getFiles: jest.fn(),
      loadUsers: jest.fn(),
      downloadRawFile: jest.fn(),
    } as any;

    statusPollingService = {
      sync: jest.fn(),
      stopAll: jest.fn(),
    };

    TestBed.overrideComponent(FileProcessingDashboardComponent, {
      set: {
        providers: [{ provide: FileProcessingStatusPollingService, useValue: statusPollingService }],
      },
    });

    await TestBed.configureTestingModule({
      imports: [FileProcessingDashboardComponent],
      providers: [{ provide: FileProcessingFacade, useValue: facade }, FileProcessingToastService],
    }).compileComponents();

    fixture = TestBed.createComponent(FileProcessingDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => jest.restoreAllMocks());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('should call getFiles on init', () => {
      component.ngOnInit();

      expect(facade.getFiles).toHaveBeenCalled();
    });

    it('should call loadUsers on init', () => {
      component.ngOnInit();

      expect(facade.loadUsers).toHaveBeenCalled();
    });

    it('should sync status polling from files signal', () => {
      expect(statusPollingService.sync).toHaveBeenCalled();
    });

    it('should pass refresh callback to sync that calls getFiles', () => {
      const refreshCallback = statusPollingService.sync.mock.calls.at(-1)?.[1] as (() => void) | undefined;

      expect(refreshCallback).toBeDefined();

      facade.getFiles.mockClear();
      refreshCallback?.();

      expect(facade.getFiles).toHaveBeenCalled();
    });

    it('should re-sync polling when file list updates', () => {
      const syncCallsBefore = statusPollingService.sync.mock.calls.length;
      facade.fileProcessingJobs$.next([
        {
          fileId: 'f-1',
          fileNo: 1,
          fileName: 'job.csv',
          manufacturerName: 'Acme',
          status: 'InProgress',
          activeStep: 'Mapping',
          steps: [],
          priority: 'Medium',
          updatedAt: '2026-01-01',
          uploadedBy: 'user@test.com',
          countries: [],
          manufacturerUccNumber: '123',
          assignedTo: 'user@test.com',
          uploadedAt: '2026-01-01',
        } as any,
      ]);
      fixture.detectChanges();

      expect(statusPollingService.sync.mock.calls.length).toBeGreaterThan(syncCallsBefore);
    });

    it('should pass onComparisonCompleted callback to sync that shows a success toast', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      const onComparisonCompleted = statusPollingService.sync.mock.calls.at(-1)?.[2] as
        | ((file: FileJob) => void)
        | undefined;

      expect(onComparisonCompleted).toBeDefined();

      onComparisonCompleted?.({ fileName: 'report.csv' } as FileJob);

      expect(toastService.toast()?.message).toBe('Job report.csv was completed.');
      expect(toastService.toast()?.type).toBe(ToastNotificationType.Success);
    });
  });

  describe('comparisonApproved$ subscription', () => {
    it('should show EDMS info toast and clear approval when comparisonApproved emits true', () => {
      const toastService = TestBed.inject(FileProcessingToastService);

      facade.comparisonApproved$.next(true);
      fixture.detectChanges();

      expect(facade.clearComparisonApproved).toHaveBeenCalled();
      expect(toastService.toast()?.message).toBe('Please wait. Loading data to EDMS.');
      expect(toastService.toast()?.type).toBe(ToastNotificationType.Info);
    });

    it('should not show toast or clear when comparisonApproved emits false', () => {
      const toastService = TestBed.inject(FileProcessingToastService);

      facade.comparisonApproved$.next(false);
      fixture.detectChanges();

      expect(facade.clearComparisonApproved).not.toHaveBeenCalled();
      expect(toastService.toast()).toBeNull();
    });
  });

  describe('openModal()', () => {
    it('should call openModal on the UploadFileModalComponent child', () => {
      const mockModal = { openModal: jest.fn() };
      jest.spyOn(component, 'uploadFileModal').mockReturnValue(mockModal as any);

      component.openModal();

      expect(mockModal.openModal).toHaveBeenCalled();
    });

    it('should not throw when uploadFileModal is undefined', () => {
      jest.spyOn(component, 'uploadFileModal').mockReturnValue(undefined);

      expect(() => component.openModal()).not.toThrow();
    });
  });

  describe('expandAll()', () => {
    it('should call expandAll on the dashboard grid child', () => {
      const mockGrid = { expandAll: jest.fn() };
      jest.spyOn(component, 'dashboardGrid').mockReturnValue(mockGrid as any);

      component.expandAll();

      expect(mockGrid.expandAll).toHaveBeenCalled();
    });

    it('should not throw when dashboardGrid is undefined', () => {
      jest.spyOn(component, 'dashboardGrid').mockReturnValue(undefined);

      expect(() => component.expandAll()).not.toThrow();
    });
  });

  describe('collapseAll()', () => {
    it('should call collapseAll on the dashboard grid child', () => {
      const mockGrid = { collapseAll: jest.fn() };
      jest.spyOn(component, 'dashboardGrid').mockReturnValue(mockGrid as any);

      component.collapseAll();

      expect(mockGrid.collapseAll).toHaveBeenCalled();
    });

    it('should not throw when dashboardGrid is undefined', () => {
      jest.spyOn(component, 'dashboardGrid').mockReturnValue(undefined);

      expect(() => component.collapseAll()).not.toThrow();
    });
  });

  describe('allExpanded', () => {
    it('should return false when dashboardGrid is undefined', () => {
      jest.spyOn(component, 'dashboardGrid').mockReturnValue(undefined);

      expect(component.allExpanded()).toBe(false);
    });

    it('should return the allExpanded signal value from the grid', () => {
      const { signal } = jest.requireActual<typeof import('@angular/core')>('@angular/core');
      const mockGrid = { allExpanded: signal(true) };
      jest.spyOn(component, 'dashboardGrid').mockReturnValue(mockGrid as any);

      expect(component.allExpanded()).toBe(true);
    });
  });

  describe('ngOnDestroy()', () => {
    it('should stop polling service when component is destroyed', () => {
      fixture.destroy();

      expect(statusPollingService.stopAll).toHaveBeenCalled();
    });
  });

  describe('onMetadataChange()', () => {
    it('should delegate to saveFileMetadata on the facade with fileId and changes', () => {
      const event = { fileId: 'file-abc', changes: { priority: 'High' } as any };

      component.onMetadataChange(event);

      expect(facade.saveFileMetadata).toHaveBeenCalledWith('file-abc', { priority: 'High' });
    });
  });

  describe('onDownloadFile()', () => {
    it('should call downloadRawFile on the facade with the provided fileId', () => {
      (facade as any).downloadRawFile = jest.fn();
      component.onDownloadFile('file-uuid-xyz');
      expect((facade as any).downloadRawFile).toHaveBeenCalledWith('file-uuid-xyz');
    });
  });

  describe('downloadRawFileFailure$ toast subscription', () => {
    it('should show an error toast when downloadRawFileFailure$ emits', () => {
      const toastSpy = jest.spyOn(component.toastService, 'show');
      downloadFailureSubject.next();
      expect(toastSpy).toHaveBeenCalledWith(expect.objectContaining({ type: ToastNotificationType.Error }));
    });

    it('should not show a toast when downloadRawFileFailure$ has not emitted', () => {
      const toastSpy = jest.spyOn(component.toastService, 'show');
      expect(toastSpy).not.toHaveBeenCalledWith(expect.objectContaining({ type: ToastNotificationType.Error }));
    });
  });

  describe('users signal', () => {
    it('should emit an empty array initially', () => {
      expect(component.users()).toEqual([]);
    });

    it('should reflect updates from facade.users$', () => {
      const mockUsers: User[] = [{ userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' }];
      facade.users$.next(mockUsers);
      fixture.detectChanges();

      expect(component.users()).toEqual(mockUsers);
    });
  });
});
