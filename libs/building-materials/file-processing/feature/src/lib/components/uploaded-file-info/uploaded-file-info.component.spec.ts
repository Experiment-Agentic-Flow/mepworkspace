import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadFileStatus } from '@hcworkspace/building-materials/file-processing/model';
import { UploadedFileInfoComponent } from './uploaded-file-info.component';

describe('UploadedFileInfoComponent', () => {
  let component: UploadedFileInfoComponent;
  let fixture: ComponentFixture<UploadedFileInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UploadedFileInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadedFileInfoComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should expose the UploadFileStatus enum', () => {
    expect(component.uploadFileStatus).toBe(UploadFileStatus);
  });

  describe('onCancelUpload()', () => {
    it('should emit cancelUpload', () => {
      let emitted = false;
      component.cancelUpload.subscribe(() => (emitted = true));

      component.onCancelUpload();

      expect(emitted).toBe(true);
    });
  });

  describe('onFileDelete()', () => {
    it('should emit fileDelete', () => {
      let emitted = false;
      component.fileDelete.subscribe(() => (emitted = true));

      component.onFileDelete();

      expect(emitted).toBe(true);
    });
  });
});
