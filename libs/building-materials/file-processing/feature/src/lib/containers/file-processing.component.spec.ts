import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileProcessingComponent } from './file-processing.component';

describe('FileProcessingComponent', () => {
  let component: FileProcessingComponent;
  let fixture: ComponentFixture<FileProcessingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileProcessingComponent],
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

    fixture = TestBed.createComponent(FileProcessingComponent);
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
