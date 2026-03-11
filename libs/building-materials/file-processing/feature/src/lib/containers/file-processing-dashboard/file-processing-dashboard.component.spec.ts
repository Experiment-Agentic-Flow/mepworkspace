import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileProcessingDashboardComponent } from './file-processing-dashboard.component';

describe('FileProcessingDashboardComponent', () => {
  let component: FileProcessingDashboardComponent;
  let fixture: ComponentFixture<FileProcessingDashboardComponent>;
  let facade: { getFiles: jest.Mock; getManufacturers: jest.Mock };

  beforeEach(async () => {
    facade = {
      uploadFileStatus$: new BehaviorSubject(null),
      saveFileMetadataSuccess$: new Subject<void>(),
      manufacturers$: new BehaviorSubject([]),
      fileProcessingJobs$: new BehaviorSubject(null),
      uploadFile: jest.fn(),
      deleteFile: jest.fn(),
      getManufacturers: jest.fn(),
      saveFileMetadata: jest.fn(),
      getFiles: jest.fn(),
    } as any;

    await TestBed.configureTestingModule({
      imports: [FileProcessingDashboardComponent],
      providers: [{ provide: FileProcessingFacade, useValue: facade }],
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
});
