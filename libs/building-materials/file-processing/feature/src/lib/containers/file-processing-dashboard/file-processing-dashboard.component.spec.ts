import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileProcessingDashboardComponent } from './file-processing-dashboard.component';

describe('FileProcessingDashboardComponent', () => {
  let component: FileProcessingDashboardComponent;
  let fixture: ComponentFixture<FileProcessingDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileProcessingDashboardComponent],
      providers: [
        {
          provide: FileProcessingFacade,
          useValue: {
            uploadFileStatus$: new BehaviorSubject(null),
            saveFileMetadataSuccess$: new Subject<void>(),
            manufacturers$: new BehaviorSubject([]),
            uploadFile: jest.fn(),
            deleteFile: jest.fn(),
            getManufacturers: jest.fn(),
            saveFileMetadata: jest.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FileProcessingDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
});
